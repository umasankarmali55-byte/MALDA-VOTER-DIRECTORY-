import * as XLSX from 'xlsx';
import type {VoterRecord} from '../data/voters';
import type {FamilyGroup, WardFilter} from './directory';

const HEADERS = [
  'BOOTH NUMBER',
  'VILLAGE',
  'VOTER SL NO',
  'Family Serial No',
  'HOUSE NUMBER',
  'ELECTOR NAME',
  'RELATION',
  'RELATIVE NAME',
  'EPIC NO',
  'GENDER',
  'AGE',
  'WARD NO',
  'REMARK',
  'MOBILE NO',
];

function flattenRows(families: FamilyGroup[]) {
  const rows: (string | number)[][] = [];
  for (const family of families) {
    for (const m of family.members) {
      rows.push([
        m.booth || '',
        m.village || '',
        m.sl || '',
        m.famSl || '',
        m.house || '',
        m.name || '',
        m.relation || '',
        m.relative || '',
        m.epic || '',
        m.gender || '',
        m.age || '',
        m.ward || '',
        m.remarks || '',
        m.mobile || '',
      ]);
    }
  }
  return rows;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function getExportFilename(
  ext: string,
  selectedCount: number,
  ward: WardFilter,
  hasQuery: boolean,
): string {
  if (selectedCount > 0) {
    return `malda_selected_${selectedCount}_families.${ext}`;
  }
  if (hasQuery) {
    return `malda_filtered_families.${ext}`;
  }
  return `malda_ward_${ward}_families.${ext}`;
}

export function exportToCsv(families: FamilyGroup[], filename: string): number {
  const rows = flattenRows(families);
  const lines = [
    HEADERS.join(','),
    ...rows.map((r) =>
      r.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','),
    ),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  downloadBlob(blob, filename);
  return rows.length;
}

export function exportToExcel(families: FamilyGroup[], filename: string): number {
  const rows = [HEADERS, ...flattenRows(families)];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    {wch: 12},
    {wch: 10},
    {wch: 10},
    {wch: 14},
    {wch: 12},
    {wch: 24},
    {wch: 10},
    {wch: 24},
    {wch: 18},
    {wch: 8},
    {wch: 6},
    {wch: 9},
    {wch: 14},
    {wch: 14},
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Voter Families');
  XLSX.writeFile(wb, filename);
  return rows.length - 1;
}

export function exportCustomBackupJson(customMembers: VoterRecord[]): void {
  const payload = {
    app: 'Malda Voter Directory',
    exportedAt: new Date().toISOString(),
    count: customMembers.length,
    customMembers,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const dateStamp = new Date().toISOString().slice(0, 10);
  downloadBlob(blob, `malda_added_members_backup_${dateStamp}.json`);
}

export function parseCustomBackupJson(text: string): VoterRecord[] {
  const parsed = JSON.parse(text);
  const list = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.customMembers)
      ? parsed.customMembers
      : null;
  if (!list) {
    throw new Error('Invalid backup file format.');
  }
  return (list as Record<string, unknown>[])
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item.name === 'string' && item.name.trim().length > 0,
    )
    .map((item) => ({
      booth: String(item.booth || '96'),
      village: String(item.village || 'Malda'),
      sl: String(item.sl || ''),
      famSl: String(item.famSl || item.house || ''),
      house: String(item.house || ''),
      name: String(item.name || '').trim(),
      relation: String(item.relation || 'Father'),
      relative: String(item.relative || ''),
      epic: String(item.epic || '').toUpperCase(),
      gender: String(item.gender || 'M'),
      age: String(item.age || ''),
      ward: String(item.ward || '3'),
      remarks: String(item.remarks || 'New Member'),
      mobile: String(item.mobile || ''),
      isCustom: true,
      customId:
        typeof item.customId === 'string'
          ? item.customId
          : `custom_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    }));
}
