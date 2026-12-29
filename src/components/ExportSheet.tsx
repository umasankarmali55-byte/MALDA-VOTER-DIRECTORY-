import React, {useRef} from 'react';
import {
  FileSpreadsheet,
  FileText,
  Printer,
  Download,
  Upload,
  X,
} from 'lucide-react';

interface ExportSheetProps {
  isOpen: boolean;
  targetCount: number;
  selectedCount: number;
  customCount: number;
  onClose: () => void;
  onExportExcel: () => void;
  onExportCsv: () => void;
  onPrint: () => void;
  onBackupJson: () => void;
  onRestoreJson: (file: File) => void;
}

export const ExportSheet: React.FC<ExportSheetProps> = ({
  isOpen,
  targetCount,
  selectedCount,
  customCount,
  onClose,
  onExportExcel,
  onExportCsv,
  onPrint,
  onBackupJson,
  onRestoreJson,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const scopeText =
    selectedCount > 0
      ? `${selectedCount} selected ${selectedCount === 1 ? 'family' : 'families'}`
      : `${targetCount} shown ${targetCount === 1 ? 'family' : 'families'}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-xs sm:items-center sm:p-4 no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-sheet-title"
        className="w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-indigo-600 via-sky-600 to-teal-600 px-5 pb-4 pt-3 text-white sm:pt-4">
          <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/40 sm:hidden" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="export-sheet-title"
                className="text-base font-bold text-white"
              >
                Export &amp; Backup
              </h2>
              <p className="mt-0.5 text-xs text-sky-50">
                Current scope: <strong className="text-white">{scopeText}</strong>
                {' · '}Works fully offline
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close export menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-5">
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                onExportExcel();
                onClose();
              }}
              className="flex min-h-[56px] w-full items-center gap-3.5 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-green-50/70 px-4 py-3 text-left transition hover:border-emerald-300 hover:shadow-xs active:scale-[0.99] cursor-pointer"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
                <FileSpreadsheet className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-emerald-950">
                  Download Excel (.xlsx)
                </div>
                <div className="text-xs text-emerald-800/80">
                  Spreadsheet ready for sharing or editing
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                onExportCsv();
                onClose();
              }}
              className="flex min-h-[56px] w-full items-center gap-3.5 rounded-xl border border-sky-200 bg-gradient-to-r from-sky-50 to-cyan-50/70 px-4 py-3 text-left transition hover:border-sky-300 hover:shadow-xs active:scale-[0.99] cursor-pointer"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white shadow-xs">
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-sky-950">
                  Download CSV (.csv)
                </div>
                <div className="text-xs text-sky-800/80">
                  Universal UTF-8 table format
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                setTimeout(onPrint, 120);
              }}
              className="flex min-h-[56px] w-full items-center gap-3.5 rounded-xl border border-rose-200 bg-gradient-to-r from-rose-50 to-orange-50/60 px-4 py-3 text-left transition hover:border-rose-300 hover:shadow-xs active:scale-[0.99] cursor-pointer"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow-xs">
                <Printer className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-rose-950">
                  Print / Save as PDF (A4)
                </div>
                <div className="text-xs text-rose-800/80">
                  Clean family-grouped sheets ready for printing
                </div>
              </div>
            </button>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-bold text-violet-900">
                Added Members Backup
              </span>
              <span className="font-semibold text-violet-600 tabular-nums">
                {customCount} saved locally
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={customCount === 0}
                onClick={() => {
                  onBackupJson();
                  onClose();
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 text-xs font-bold text-violet-800 transition hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Backup JSON</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 text-xs font-bold text-indigo-800 transition hover:bg-indigo-100 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Restore JSON</span>
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onRestoreJson(file);
                  e.target.value = '';
                  onClose();
                }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
