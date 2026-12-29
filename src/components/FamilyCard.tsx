import React from 'react';
import {Phone, Plus, Pencil, Trash2, Check} from 'lucide-react';
import type {VoterRecord} from '../data/voters';
import type {FamilyGroup} from '../utils/directory';
import {HighlightText} from './HighlightText';

interface FamilyCardProps {
  family: FamilyGroup;
  query: string;
  isSelected: boolean;
  onToggleSelect: (key: string) => void;
  onAddMember: (ward: string, house: string, famSl: string) => void;
  onEditCustom: (record: VoterRecord) => void;
  onDeleteCustom: (record: VoterRecord) => void;
}

const WARD_THEMES: Record<
  string,
  {
    headerBg: string;
    border: string;
    houseBg: string;
    wardText: string;
    countText: string;
    addBtn: string;
    checkBg: string;
  }
> = {
  '2': {
    headerBg: 'bg-gradient-to-r from-sky-100 via-blue-50 to-indigo-50',
    border: 'border-sky-200/90 hover:border-sky-300',
    houseBg: 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white',
    wardText: 'text-sky-800',
    countText: 'text-indigo-700',
    addBtn:
      'border-sky-200 bg-white text-sky-800 hover:border-sky-300 hover:bg-sky-50',
    checkBg: 'border-sky-600 bg-sky-600 text-white',
  },
  '3': {
    headerBg: 'bg-gradient-to-r from-teal-100 via-emerald-50 to-cyan-50',
    border: 'border-teal-200/90 hover:border-teal-300',
    houseBg: 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white',
    wardText: 'text-teal-800',
    countText: 'text-emerald-700',
    addBtn:
      'border-teal-200 bg-white text-teal-800 hover:border-teal-300 hover:bg-teal-50',
    checkBg: 'border-teal-600 bg-teal-600 text-white',
  },
  '4': {
    headerBg: 'bg-gradient-to-r from-amber-100 via-orange-50 to-rose-50/70',
    border: 'border-amber-200/90 hover:border-amber-300',
    houseBg: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white',
    wardText: 'text-amber-900',
    countText: 'text-orange-700',
    addBtn:
      'border-amber-200 bg-white text-amber-900 hover:border-amber-300 hover:bg-amber-50',
    checkBg: 'border-amber-600 bg-amber-600 text-white',
  },
};

const DEFAULT_THEME = WARD_THEMES['3'];

export const FamilyCard: React.FC<FamilyCardProps> = ({
  family,
  query,
  isSelected,
  onToggleSelect,
  onAddMember,
  onEditCustom,
  onDeleteCustom,
}) => {
  const theme = WARD_THEMES[family.ward] || DEFAULT_THEME;
  const memberCountLabel = `${family.members.length} ${
    family.members.length === 1 ? 'member' : 'members'
  }`;

  return (
    <article
      className={`overflow-hidden rounded-2xl bg-white transition-all duration-150 ${
        isSelected
          ? 'ring-2 ring-teal-600 shadow-md shadow-teal-900/10'
          : `border ${theme.border} shadow-[0_3px_12px_rgba(15,23,42,0.06)] hover:shadow-[0_6px_18px_rgba(15,23,42,0.09)]`
      }`}
    >
      <header
        className={`flex items-start justify-between gap-3 border-b border-slate-200/60 px-4 py-3.5 ${theme.headerBg}`}
      >
        <div className="flex min-w-0 items-start gap-2.5">
          <button
            type="button"
            role="checkbox"
            aria-checked={isSelected}
            aria-label={`Select House ${family.house}, Ward ${family.ward}`}
            onClick={() => onToggleSelect(family.key)}
            className="-ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/70 cursor-pointer"
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-md border-2 transition ${
                isSelected ? theme.checkBg : 'border-slate-300 bg-white'
              }`}
            >
              {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
            </span>
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                className={`rounded-lg px-2.5 py-0.5 text-sm font-bold tracking-tight shadow-xs tabular-nums ${theme.houseBg}`}
              >
                House #{<HighlightText text={family.house || '-'} query={query} />}
              </h2>
              <span className={`text-xs font-bold ${theme.wardText}`}>
                Ward {family.ward}
              </span>
            </div>
            <p className="mt-1 truncate text-xs font-medium text-slate-600 tabular-nums">
              {family.famSl && (
                <>
                  <span>
                    Fam Sl <HighlightText text={family.famSl} query={query} />
                  </span>
                  <span aria-hidden="true"> · </span>
                </>
              )}
              <span className={`font-semibold ${theme.countText}`}>
                {memberCountLabel}
              </span>
              <span aria-hidden="true"> · </span>
              <span>Booth {family.booth}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onAddMember(family.ward, family.house, family.famSl)}
          className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold shadow-xs transition active:scale-[0.98] whitespace-nowrap cursor-pointer ${theme.addBtn}`}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Member</span>
        </button>
      </header>

      <ul className="divide-y divide-slate-100">
        {family.members.map((m, idx) => {
          const isMatched = family.matchedIndices.has(idx);
          const genderLabel =
            m.gender === 'M' ? 'Male' : m.gender === 'F' ? 'Female' : 'Other';
          const genderStyle =
            m.gender === 'M'
              ? 'bg-sky-100 text-sky-800'
              : m.gender === 'F'
                ? 'bg-rose-100 text-rose-800'
                : 'bg-violet-100 text-violet-800';
          const hasEpic = Boolean(m.epic && m.epic.trim());
          const hasMobile = Boolean(m.mobile && m.mobile.trim());

          return (
            <li
              key={m.customId || `${family.key}_${m.sl}_${idx}`}
              className={`px-4 py-3 transition-colors ${
                isMatched
                  ? 'bg-gradient-to-r from-amber-100/90 via-yellow-50 to-amber-50/70'
                  : 'bg-white hover:bg-slate-50/70'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600 tabular-nums">
                      #{m.sl || '-'}
                    </span>
                    <span className="text-[15px] font-bold leading-snug text-slate-900">
                      <HighlightText text={m.name} query={query} />
                    </span>
                    {m.isCustom && (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        Added
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    <span className="text-slate-500">
                      {m.relation || 'Relative'}:
                    </span>{' '}
                    <span className="font-semibold text-slate-800">
                      <HighlightText text={m.relative || '-'} query={query} />
                    </span>
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1 text-xs tabular-nums">
                  <span
                    className={`rounded-md px-2 py-0.5 font-bold ${genderStyle}`}
                  >
                    {genderLabel}
                  </span>
                  {m.age && (
                    <span className="font-semibold text-slate-500">
                      {m.age} yrs
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono font-semibold tabular-nums ${
                      hasEpic
                        ? 'bg-indigo-50 text-indigo-900'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {hasEpic ? (
                      <HighlightText text={m.epic} query={query} />
                    ) : (
                      'No EPIC'
                    )}
                  </span>

                  {m.remarks && (
                    <span className="rounded-md bg-orange-100 px-2 py-0.5 font-bold text-orange-800">
                      {m.remarks}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {hasMobile && (
                    <a
                      href={`tel:${m.mobile.trim()}`}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-2.5 py-1 font-mono text-xs font-semibold text-white shadow-xs transition hover:from-emerald-700 hover:to-teal-700 active:scale-[0.98] tabular-nums whitespace-nowrap"
                    >
                      <Phone className="h-3 w-3" aria-hidden="true" />
                      <span>
                        <HighlightText text={m.mobile.trim()} query={query} />
                      </span>
                    </a>
                  )}

                  {m.isCustom && (
                    <>
                      <button
                        type="button"
                        onClick={() => onEditCustom(m)}
                        aria-label={`Edit ${m.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700 transition hover:bg-sky-100 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCustom(m)}
                        aria-label={`Remove ${m.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-700 transition hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </article>
  );
};
