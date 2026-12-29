import React from 'react';
import type {FamilyGroup} from '../utils/directory';

interface PrintViewProps {
  families: FamilyGroup[];
  titleNote: string;
}

export const PrintView: React.FC<PrintViewProps> = ({families, titleNote}) => {
  const totalMembers = families.reduce((sum, f) => sum + f.members.length, 0);

  return (
    <section className="print-only text-slate-900">
      <div className="mb-3 border-b border-slate-300 pb-2">
        <h1 className="text-lg font-bold text-teal-800">
          Malda Voter Directory — Booth 96
        </h1>
        <p className="text-xs text-slate-600 tabular-nums">
          {titleNote} · {families.length} families · {totalMembers} electors
        </p>
      </div>

      <div className="space-y-3">
        {families.map((family) => (
          <div
            key={family.key}
            className="print-card overflow-hidden rounded-md border border-slate-400"
          >
            <div className="flex items-center justify-between bg-slate-100 px-2.5 py-1.5 text-xs font-bold">
              <span>
                House #{family.house || '-'} · Ward {family.ward}
                {family.famSl ? ` · Fam Sl ${family.famSl}` : ''} · Village:{' '}
                {family.village} (Booth {family.booth})
              </span>
              <span>
                {family.members.length}{' '}
                {family.members.length === 1 ? 'Member' : 'Members'}
              </span>
            </div>
            <table className="w-full border-collapse text-left text-[10.5px]">
              <thead>
                <tr className="border-t border-slate-300 bg-slate-50 text-slate-700">
                  <th className="px-2 py-1 font-semibold">Sl</th>
                  <th className="px-2 py-1 font-semibold">Elector Name</th>
                  <th className="px-2 py-1 font-semibold">Relation</th>
                  <th className="px-2 py-1 font-semibold">Relative Name</th>
                  <th className="px-2 py-1 font-semibold">EPIC No</th>
                  <th className="px-2 py-1 font-semibold">Sex</th>
                  <th className="px-2 py-1 font-semibold">Age</th>
                  <th className="px-2 py-1 font-semibold">Mobile</th>
                  <th className="px-2 py-1 font-semibold">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {family.members.map((m, idx) => (
                  <tr
                    key={m.customId || `${family.key}_p_${idx}`}
                    className="border-t border-slate-200"
                  >
                    <td className="px-2 py-1 font-mono tabular-nums">
                      {m.sl || '-'}
                    </td>
                    <td className="px-2 py-1 font-semibold">{m.name}</td>
                    <td className="px-2 py-1">{m.relation}</td>
                    <td className="px-2 py-1">{m.relative}</td>
                    <td className="px-2 py-1 font-mono">{m.epic || '-'}</td>
                    <td className="px-2 py-1">{m.gender}</td>
                    <td className="px-2 py-1 tabular-nums">{m.age}</td>
                    <td className="px-2 py-1 font-mono tabular-nums">
                      {m.mobile || '-'}
                    </td>
                    <td className="px-2 py-1">{m.remarks || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </section>
  );
};
