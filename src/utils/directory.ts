import type {VoterRecord} from '../data/voters';

export const CUSTOM_STORAGE_KEY = 'malda_voter_custom_members_v1';

export type SearchMode = 'all' | 'name' | 'epic' | 'relative' | 'house';
export type WardFilter = 'all' | '2' | '3' | '4';
export type QuickFilter = 'all' | 'form16' | 'no-epic' | 'has-mobile' | 'custom';
export type SortMode = 'house' | 'name' | 'size';

export interface FamilyGroup {
  key: string;
  ward: string;
  house: string;
  famSl: string;
  village: string;
  booth: string;
  members: VoterRecord[];
  matchedIndices: Set<number>;
}

export function makeCustomId(): string {
  return `custom_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function loadCustomMembers(): VoterRecord[] {
  try {
    const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      ...item,
      isCustom: true,
      customId: item.customId || makeCustomId(),
    }));
  } catch {
    return [];
  }
}

export function saveCustomMembers(members: VoterRecord[]): void {
  try {
    localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(members));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function makeFamilyKey(rec: VoterRecord): string {
  return `${rec.ward}__${rec.famSl || rec.house || '0'}`;
}

export function matchesQuery(
  rec: VoterRecord,
  queryLower: string,
  mode: SearchMode,
): boolean {
  if (!queryLower) return true;
  if (mode === 'name') {
    return (rec.name || '').toLowerCase().includes(queryLower);
  }
  if (mode === 'epic') {
    return (rec.epic || '').toLowerCase().includes(queryLower);
  }
  if (mode === 'relative') {
    return (rec.relative || '').toLowerCase().includes(queryLower);
  }
  if (mode === 'house') {
    return (
      (rec.house || '').toLowerCase() === queryLower ||
      (rec.famSl || '').toLowerCase() === queryLower
    );
  }
  return (
    (rec.name || '').toLowerCase().includes(queryLower) ||
    (rec.epic || '').toLowerCase().includes(queryLower) ||
    (rec.relative || '').toLowerCase().includes(queryLower) ||
    (rec.house || '').toLowerCase() === queryLower ||
    (rec.famSl || '').toLowerCase() === queryLower ||
    (rec.mobile || '').toLowerCase().includes(queryLower) ||
    (rec.sl || '').toLowerCase() === queryLower
  );
}

export function matchesQuickFilter(rec: VoterRecord, quick: QuickFilter): boolean {
  if (quick === 'all') return true;
  if (quick === 'form16') {
    return (rec.remarks || '').toLowerCase().includes('form 16');
  }
  if (quick === 'no-epic') {
    return !rec.epic || rec.epic.trim() === '' || rec.epic.trim().endsWith('-');
  }
  if (quick === 'has-mobile') {
    return Boolean(rec.mobile && rec.mobile.trim().length > 0);
  }
  if (quick === 'custom') {
    return Boolean(rec.isCustom);
  }
  return true;
}

export function buildFamilyIndex(allRecords: VoterRecord[]): Map<string, VoterRecord[]> {
  const map = new Map<string, VoterRecord[]>();
  for (const rec of allRecords) {
    const key = makeFamilyKey(rec);
    const list = map.get(key);
    if (list) {
      list.push(rec);
    } else {
      map.set(key, [rec]);
    }
  }
  return map;
}

export function getSortedFamilyKeys(map: Map<string, VoterRecord[]>): string[] {
  return Array.from(map.keys()).sort((a, b) => {
    const [wa, fa] = a.split('__');
    const [wb, fb] = b.split('__');
    const wn = (parseInt(wa, 10) || 0) - (parseInt(wb, 10) || 0);
    if (wn !== 0) return wn;
    const fn = (parseInt(fa, 10) || 0) - (parseInt(fb, 10) || 0);
    if (fn !== 0) return fn;
    return fa.localeCompare(fb);
  });
}

export function filterFamilies(
  familyMap: Map<string, VoterRecord[]>,
  sortedKeys: string[],
  ward: WardFilter,
  query: string,
  mode: SearchMode,
  quick: QuickFilter,
  sortMode: SortMode,
): {families: FamilyGroup[]; totalElectors: number; totalMatches: number} {
  const trimmed = query.trim();
  const qLower = trimmed.toLowerCase();
  const families: FamilyGroup[] = [];
  let totalElectors = 0;
  let totalMatches = 0;

  for (const key of sortedKeys) {
    const members = familyMap.get(key);
    if (!members || members.length === 0) continue;
    const first = members[0];
    if (ward !== 'all' && String(first.ward) !== ward) continue;

    const matchedIndices = new Set<number>();
    const hasActiveFilter = qLower.length > 0 || quick !== 'all';

    if (!hasActiveFilter) {
      families.push({
        key,
        ward: String(first.ward),
        house: String(first.house || ''),
        famSl: String(first.famSl || ''),
        village: String(first.village || 'Malda'),
        booth: String(first.booth || '96'),
        members,
        matchedIndices,
      });
      totalElectors += members.length;
    } else {
      members.forEach((m, idx) => {
        if (matchesQuery(m, qLower, mode) && matchesQuickFilter(m, quick)) {
          matchedIndices.add(idx);
        }
      });
      if (matchedIndices.size > 0) {
        families.push({
          key,
          ward: String(first.ward),
          house: String(first.house || ''),
          famSl: String(first.famSl || ''),
          village: String(first.village || 'Malda'),
          booth: String(first.booth || '96'),
          members,
          matchedIndices,
        });
        totalElectors += members.length;
        totalMatches += matchedIndices.size;
      }
    }
  }

  if (sortMode === 'name') {
    families.sort((a, b) =>
      (a.members[0]?.name || '').localeCompare(b.members[0]?.name || ''),
    );
  } else if (sortMode === 'size') {
    families.sort((a, b) => b.members.length - a.members.length);
  }

  return {
    families,
    totalElectors,
    totalMatches: qLower.length > 0 || quick !== 'all' ? totalMatches : totalElectors,
  };
}
