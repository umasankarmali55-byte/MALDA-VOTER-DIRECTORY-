import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Search,
  X,
  Plus,
  Download,
  Printer,
  ArrowUp,
  Users,
  CheckSquare,
  FileSpreadsheet,
  SlidersHorizontal,
} from 'lucide-react';
import {INITIAL_VOTERS, type VoterRecord} from './data/voters';
import {
  buildFamilyIndex,
  filterFamilies,
  getSortedFamilyKeys,
  loadCustomMembers,
  saveCustomMembers,
  type QuickFilter,
  type SearchMode,
  type SortMode,
  type WardFilter,
} from './utils/directory';
import {
  exportCustomBackupJson,
  exportToCsv,
  exportToExcel,
  getExportFilename,
  parseCustomBackupJson,
} from './utils/export';
import {FamilyCard} from './components/FamilyCard';
import {AddMemberModal} from './components/AddMemberModal';
import {ExportSheet} from './components/ExportSheet';
import {PrintView} from './components/PrintView';
import {PWAInstallButton} from './components/PWAInstallButton';
import {OfflineBanner} from './components/OfflineBanner';
import {Toast, type ToastMessage} from './components/Toast';

const INITIAL_RENDER_LIMIT = 36;
const LOAD_MORE_STEP = 40;

const WARD_OPTIONS: {
  value: WardFilter;
  label: string;
  activeClass: string;
  idleClass: string;
}[] = [
  {
    value: 'all',
    label: 'All Wards',
    activeClass:
      'border-transparent bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-sm shadow-teal-600/25',
    idleClass:
      'border-teal-200 bg-teal-50/70 text-teal-800 hover:bg-teal-100/70',
  },
  {
    value: '2',
    label: 'Ward 2',
    activeClass:
      'border-transparent bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm shadow-sky-600/25',
    idleClass:
      'border-sky-200 bg-sky-50/70 text-sky-800 hover:bg-sky-100/70',
  },
  {
    value: '3',
    label: 'Ward 3',
    activeClass:
      'border-transparent bg-gradient-to-r from-emerald-600 to-cyan-600 text-white shadow-sm shadow-emerald-600/25',
    idleClass:
      'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100/70',
  },
  {
    value: '4',
    label: 'Ward 4',
    activeClass:
      'border-transparent bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm shadow-amber-600/25',
    idleClass:
      'border-amber-200 bg-amber-50/70 text-amber-900 hover:bg-amber-100/70',
  },
];

const SEARCH_MODES: {value: SearchMode; label: string}[] = [
  {value: 'all', label: 'All Fields'},
  {value: 'name', label: 'Name'},
  {value: 'epic', label: 'EPIC No'},
  {value: 'relative', label: 'Relative'},
  {value: 'house', label: 'House No'},
];

const QUICK_FILTERS: {value: QuickFilter; label: string}[] = [
  {value: 'all', label: 'All Electors'},
  {value: 'form16', label: 'Form 16'},
  {value: 'no-epic', label: 'No EPIC'},
  {value: 'has-mobile', label: 'Has Mobile'},
  {value: 'custom', label: 'Added Offline'},
];

export default function App() {
  const [customMembers, setCustomMembers] = useState<VoterRecord[]>(() =>
    loadCustomMembers(),
  );
  const [ward, setWard] = useState<WardFilter>('all');
  const [searchMode, setSearchMode] = useState<SearchMode>('all');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('house');
  const [rawQuery, setRawQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [renderLimit, setRenderLimit] = useState(INITIAL_RENDER_LIMIT);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(() => new Set());
  const [showFilters, setShowFilters] = useState(false);

  // Modals
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [modalPreset, setModalPreset] = useState({ward: '3', house: '', famSl: ''});
  const [editingRecord, setEditingRecord] = useState<VoterRecord | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<VoterRecord | null>(null);

  // Toast
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({id: Date.now(), text, tone});
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(rawQuery);
      setRenderLimit(INITIAL_RENDER_LIMIT);
    }, 100);
    return () => window.clearTimeout(timer);
  }, [rawQuery]);

  useEffect(() => {
    saveCustomMembers(customMembers);
  }, [customMembers]);

  const allRecords = useMemo(
    () => INITIAL_VOTERS.concat(customMembers),
    [customMembers],
  );

  const {familyMap, sortedKeys, wardCounts} = useMemo(() => {
    const map = buildFamilyIndex(allRecords);
    const keys = getSortedFamilyKeys(map);
    const counts: Record<WardFilter, number> = {all: 0, '2': 0, '3': 0, '4': 0};
    keys.forEach((k) => {
      const members = map.get(k);
      if (!members?.length) return;
      counts.all += 1;
      const w = String(members[0].ward) as WardFilter;
      if (w === '2' || w === '3' || w === '4') counts[w] += 1;
    });
    return {familyMap: map, sortedKeys: keys, wardCounts: counts};
  }, [allRecords]);

  const {families: filteredFamilies, totalElectors, totalMatches} = useMemo(
    () =>
      filterFamilies(
        familyMap,
        sortedKeys,
        ward,
        debouncedQuery,
        searchMode,
        quickFilter,
        sortMode,
      ),
    [familyMap, sortedKeys, ward, debouncedQuery, searchMode, quickFilter, sortMode],
  );

  const visibleFamilies = useMemo(
    () => filteredFamilies.slice(0, renderLimit),
    [filteredFamilies, renderLimit],
  );

  const targetFamiliesForExport = useMemo(() => {
    if (selectedKeys.size === 0) return filteredFamilies;
    const chosen = [];
    for (const k of sortedKeys) {
      if (selectedKeys.has(k)) {
        const members = familyMap.get(k);
        if (members?.length) {
          chosen.push({
            key: k,
            ward: String(members[0].ward),
            house: String(members[0].house || ''),
            famSl: String(members[0].famSl || ''),
            village: String(members[0].village || 'Malda'),
            booth: String(members[0].booth || '96'),
            members,
            matchedIndices: new Set<number>(),
          });
        }
      }
    }
    return chosen;
  }, [selectedKeys, filteredFamilies, sortedKeys, familyMap]);

  const handleToggleSelect = useCallback((key: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const handleSelectAllShown = () => {
    setSelectedKeys(new Set(filteredFamilies.map((f) => f.key)));
  };

  const handleClearSelection = () => {
    setSelectedKeys(new Set());
  };

  const handleOpenAddMember = useCallback(
    (presetWard = '', presetHouse = '', presetFamSl = '') => {
      setEditingRecord(null);
      setModalPreset({
        ward: presetWard || (ward !== 'all' ? ward : '3'),
        house: presetHouse,
        famSl: presetFamSl,
      });
      setMemberModalOpen(true);
    },
    [ward],
  );

  const handleEditCustom = useCallback((record: VoterRecord) => {
    setEditingRecord(record);
    setMemberModalOpen(true);
  }, []);

  const handleSaveMember = (record: VoterRecord, isEdit: boolean) => {
    setCustomMembers((prev) => {
      if (isEdit) {
        return prev.map((item) =>
          item.customId === record.customId ? record : item,
        );
      }
      return [...prev, record];
    });
    setMemberModalOpen(false);
    setEditingRecord(null);
    showToast(
      isEdit
        ? `Updated ${record.name}`
        : `Added ${record.name} to House #${record.house}`,
    );
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    const removedName = pendingDelete.name;
    setCustomMembers((prev) =>
      prev.filter((item) => item.customId !== pendingDelete.customId),
    );
    setPendingDelete(null);
    showToast(`Removed ${removedName}`);
  };

  const handleExportExcel = () => {
    if (targetFamiliesForExport.length === 0) {
      showToast('No families available to export', 'error');
      return;
    }
    const name = getExportFilename(
      'xlsx',
      selectedKeys.size,
      ward,
      debouncedQuery.trim().length > 0,
    );
    const count = exportToExcel(targetFamiliesForExport, name);
    showToast(`Exported ${count} electors to Excel`);
  };

  const handleExportCsv = () => {
    if (targetFamiliesForExport.length === 0) {
      showToast('No families available to export', 'error');
      return;
    }
    const name = getExportFilename(
      'csv',
      selectedKeys.size,
      ward,
      debouncedQuery.trim().length > 0,
    );
    const count = exportToCsv(targetFamiliesForExport, name);
    showToast(`Exported ${count} electors to CSV`);
  };

  const handlePrint = () => {
    if (targetFamiliesForExport.length === 0) {
      showToast('No families available to print', 'error');
      return;
    }
    window.print();
  };

  const handleBackupJson = () => {
    exportCustomBackupJson(customMembers);
    showToast(`Backed up ${customMembers.length} added members`);
  };

  const handleRestoreJson = async (file: File) => {
    try {
      const text = await file.text();
      const restored = parseCustomBackupJson(text);
      if (restored.length === 0) {
        showToast('No valid members found in file', 'error');
        return;
      }
      setCustomMembers((prev) => {
        const existingIds = new Set(prev.map((m) => m.customId));
        const merged = [...prev];
        for (const item of restored) {
          if (!existingIds.has(item.customId)) {
            merged.push(item);
            existingIds.add(item.customId);
          }
        }
        return merged;
      });
      showToast(`Restored ${restored.length} members offline`);
    } catch {
      showToast('Could not read backup file', 'error');
    }
  };

  const resetHome = () => {
    setRawQuery('');
    setDebouncedQuery('');
    setWard('all');
    setSearchMode('all');
    setQuickFilter('all');
    setSortMode('house');
    setRenderLimit(INITIAL_RENDER_LIMIT);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const focusSearch = () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
    window.setTimeout(() => searchInputRef.current?.focus(), 180);
  };

  const hasActiveFilters =
    rawQuery.trim().length > 0 ||
    ward !== 'all' ||
    quickFilter !== 'all' ||
    searchMode !== 'all';

  const printNote =
    selectedKeys.size > 0
      ? `Selected ${selectedKeys.size} families`
      : ward === 'all'
        ? 'All Wards (2, 3 & 4)'
        : `Ward ${ward}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50/80 via-sky-50/70 to-amber-50/70 text-slate-900">
      {/* Colourful Sticky Top App Bar */}
      <header className="no-print pt-safe sticky top-0 z-30 bg-gradient-to-r from-teal-700 via-emerald-600 to-sky-600 text-white shadow-md shadow-teal-900/15">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              resetHome();
            }}
            className="text-base font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 sm:text-lg"
          >
            Malda Voter Directory
          </a>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden items-center gap-2 md:flex">
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/30 backdrop-blur-xs transition hover:bg-white/25 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/30 backdrop-blur-xs transition hover:bg-white/25 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print</span>
              </button>
            </div>

            <PWAInstallButton compact />

            <button
              type="button"
              onClick={() => handleOpenAddMember()}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-teal-800 shadow-sm transition hover:bg-teal-50 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </header>

      <OfflineBanner />

      <main
        id="top"
        className="no-print mx-auto max-w-6xl px-4 pb-24 pt-4 sm:px-6 md:pb-12 md:pt-6"
      >
        {/* Directory Intro & Primary Search */}
        <section className="mb-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl [text-wrap:balance]">
                Booth 96 family roll
              </h1>
              <p className="mt-0.5 text-sm text-slate-600 tabular-nums">
                Village Malda · Wards 2, 3 &amp; 4 · {allRecords.length} electors in{' '}
                {wardCounts.all} families
              </p>
            </div>
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={rawQuery}
              onChange={(e) => setRawQuery(e.target.value)}
              placeholder="Search elector name, EPIC no, relative, house no, or mobile..."
              aria-label="Search voter directory"
              className="h-12 w-full rounded-xl border border-teal-200/80 bg-white pl-10 pr-24 text-sm text-slate-900 shadow-sm shadow-teal-900/5 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20 sm:text-[15px]"
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
              {rawQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setRawQuery('');
                    setDebouncedQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition hover:bg-rose-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                aria-expanded={showFilters}
                aria-label="Toggle search filters"
                className={`inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition cursor-pointer ${
                  showFilters || quickFilter !== 'all' || searchMode !== 'all' || sortMode !== 'house'
                    ? 'bg-gradient-to-r from-indigo-600 to-sky-600 text-white shadow-xs'
                    : 'bg-sky-50 text-sky-800 hover:bg-sky-100'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Filters</span>
              </button>
            </div>
          </div>

          {/* Colour-Coded Ward Segmented Filter */}
          <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto pb-1">
            {WARD_OPTIONS.map((opt) => {
              const active = ward === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setWard(opt.value);
                    setRenderLimit(INITIAL_RENDER_LIMIT);
                  }}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition whitespace-nowrap cursor-pointer tabular-nums active:scale-[0.98] ${
                    active ? opt.activeClass : opt.idleClass
                  }`}
                >
                  <span>{opt.label}</span>
                  <span className={active ? 'text-white/85' : 'opacity-70'}>
                    {wardCounts[opt.value]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Expandable Advanced Search Filters */}
          {showFilters && (
            <div className="mt-2.5 rounded-xl border border-slate-200 bg-white p-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <div className="mb-1.5 text-xs font-semibold text-slate-500">
                    Search inside
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SEARCH_MODES.map((m) => (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => setSearchMode(m.value)}
                        className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-medium transition whitespace-nowrap cursor-pointer ${
                          searchMode === m.value
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-semibold text-slate-500">
                    Record filter
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_FILTERS.map((q) => (
                      <button
                        key={q.value}
                        type="button"
                        onClick={() => {
                          setQuickFilter(q.value);
                          setRenderLimit(INITIAL_RENDER_LIMIT);
                        }}
                        className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-medium transition whitespace-nowrap cursor-pointer ${
                          quickFilter === q.value
                            ? 'border-teal-700 bg-teal-50 text-teal-900'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sortSelect"
                    className="mb-1.5 block text-xs font-semibold text-slate-500"
                  >
                    Sort order
                  </label>
                  <select
                    id="sortSelect"
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:border-teal-700 focus:outline-none"
                  >
                    <option value="house">House / Family Serial</option>
                    <option value="name">Elector Name (A–Z)</option>
                    <option value="size">Largest Families First</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Vibrant Gradient KPI Cards */}
        <section
          aria-label="Filtered totals"
          className="mb-4 grid grid-cols-3 gap-2.5"
        >
          <div className="rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 px-3 py-3 text-center text-white shadow-sm shadow-teal-700/20">
            <div className="font-mono text-xl font-extrabold tabular-nums sm:text-2xl">
              {filteredFamilies.length}
            </div>
            <div className="text-[11px] font-semibold text-teal-50">
              Families
            </div>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-sky-600 to-indigo-600 px-3 py-3 text-center text-white shadow-sm shadow-sky-700/20">
            <div className="font-mono text-xl font-extrabold tabular-nums sm:text-2xl">
              {totalElectors}
            </div>
            <div className="text-[11px] font-semibold text-sky-50">
              Electors
            </div>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 px-3 py-3 text-center text-white shadow-sm shadow-amber-700/20">
            <div className="font-mono text-xl font-extrabold tabular-nums sm:text-2xl">
              {totalMatches}
            </div>
            <div className="text-[11px] font-semibold text-amber-50">
              {debouncedQuery.trim() || quickFilter !== 'all' ? 'Matches' : 'Listed'}
            </div>
          </div>
        </section>

        {/* Selection Toolbar */}
        {selectedKeys.size > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-700 px-4 py-3 text-white shadow-md shadow-indigo-900/20">
            <span className="text-sm font-bold tabular-nums">
              {selectedKeys.size}{' '}
              {selectedKeys.size === 1 ? 'family' : 'families'} selected
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleSelectAllShown}
                className="min-h-[34px] rounded-lg bg-white/15 px-2.5 text-xs font-bold text-white transition hover:bg-white/25 whitespace-nowrap cursor-pointer"
              >
                All shown
              </button>
              <button
                type="button"
                onClick={handleExportExcel}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-emerald-500 px-2.5 text-xs font-bold text-white transition hover:bg-emerald-600 whitespace-nowrap cursor-pointer"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Excel</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-sky-500 px-2.5 text-xs font-bold text-white transition hover:bg-sky-600 whitespace-nowrap cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print</span>
              </button>
              <button
                type="button"
                onClick={handleClearSelection}
                className="min-h-[34px] rounded-lg bg-white/20 px-2.5 text-xs font-bold text-white transition hover:bg-white/30 whitespace-nowrap cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* Result Action Row */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span className="tabular-nums">
            Showing <strong className="text-slate-900">{visibleFamilies.length}</strong>{' '}
            of <strong className="text-slate-900">{filteredFamilies.length}</strong>{' '}
            families
            {debouncedQuery.trim() ? ` for “${debouncedQuery.trim()}”` : ''}
          </span>

          <div className="flex items-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetHome}
                className="font-semibold text-slate-600 hover:text-slate-900 whitespace-nowrap cursor-pointer"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={
                selectedKeys.size > 0 && selectedKeys.size >= filteredFamilies.length
                  ? handleClearSelection
                  : handleSelectAllShown
              }
              className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:text-teal-900 whitespace-nowrap cursor-pointer"
            >
              <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {selectedKeys.size > 0 && selectedKeys.size >= filteredFamilies.length
                  ? 'Clear selection'
                  : 'Select all'}
              </span>
            </button>
          </div>
        </div>

        {/* Family Cards Grid */}
        {visibleFamilies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h2 className="text-base font-bold text-slate-900">
              No matching families found
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Try a different name, house number, EPIC code, or clear active
              filters.
            </p>
            <button
              type="button"
              onClick={resetHome}
              className="mt-4 min-h-[42px] rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 cursor-pointer"
            >
              Show All Families
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
            {visibleFamilies.map((family) => (
              <FamilyCard
                key={family.key}
                family={family}
                query={debouncedQuery}
                isSelected={selectedKeys.has(family.key)}
                onToggleSelect={handleToggleSelect}
                onAddMember={handleOpenAddMember}
                onEditCustom={handleEditCustom}
                onDeleteCustom={(rec) => setPendingDelete(rec)}
              />
            ))}
          </div>
        )}

        {/* Load More Pagination */}
        {filteredFamilies.length > renderLimit && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setRenderLimit((prev) => prev + LOAD_MORE_STEP)}
              className="min-h-[46px] rounded-xl bg-gradient-to-r from-teal-600 via-emerald-600 to-sky-600 px-7 text-sm font-bold text-white shadow-md shadow-teal-700/20 transition hover:opacity-95 active:scale-[0.98] tabular-nums cursor-pointer"
            >
              Load More ({filteredFamilies.length - renderLimit} remaining)
            </button>
          </div>
        )}
      </main>

      {/* Colourful Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Primary mobile navigation"
        className="no-print pb-safe fixed bottom-0 left-0 right-0 z-30 border-t border-teal-100 bg-white/95 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] backdrop-blur-md md:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          <button
            type="button"
            onClick={resetHome}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-teal-700 cursor-pointer"
          >
            <Users className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-bold">Families</span>
          </button>

          <button
            type="button"
            onClick={focusSearch}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-sky-600 active:text-sky-800 cursor-pointer"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-semibold">Search</span>
          </button>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-emerald-600 active:text-emerald-800 cursor-pointer"
          >
            <Download className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-semibold">Export</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-rose-600 active:text-rose-800 cursor-pointer"
          >
            <Printer className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-semibold">Print</span>
          </button>

          <button
            type="button"
            onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
            className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-indigo-600 active:text-indigo-800 cursor-pointer"
          >
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-semibold">Top</span>
          </button>
        </div>
      </nav>

      {/* Print-Only A4 Layout */}
      <PrintView families={targetFamiliesForExport} titleNote={printNote} />

      {/* Add / Edit Member Modal */}
      <AddMemberModal
        isOpen={memberModalOpen}
        initialWard={modalPreset.ward}
        initialHouse={modalPreset.house}
        initialFamSl={modalPreset.famSl}
        editingRecord={editingRecord}
        onClose={() => {
          setMemberModalOpen(false);
          setEditingRecord(null);
        }}
        onSave={handleSaveMember}
      />

      {/* Export & Backup Bottom Sheet */}
      <ExportSheet
        isOpen={exportOpen}
        targetCount={targetFamiliesForExport.length}
        selectedCount={selectedKeys.size}
        customCount={customMembers.length}
        onClose={() => setExportOpen(false)}
        onExportExcel={handleExportExcel}
        onExportCsv={handleExportCsv}
        onPrint={handlePrint}
        onBackupJson={handleBackupJson}
        onRestoreJson={handleRestoreJson}
      />

      {/* Confirm Delete Modal for Custom Members */}
      {pendingDelete && (
        <div
          className="no-print fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setPendingDelete(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-member-title"
            className="w-full max-w-sm rounded-t-3xl bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl sm:pb-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="delete-member-title"
              className="text-base font-bold text-slate-900"
            >
              Remove added member?
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              This will delete <strong>{pendingDelete.name}</strong> from House #
              {pendingDelete.house} (Ward {pendingDelete.ward}) on this device.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="min-h-[42px] rounded-xl bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} />
    </div>
  );
}
