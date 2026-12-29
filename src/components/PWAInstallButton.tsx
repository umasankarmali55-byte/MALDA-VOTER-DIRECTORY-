import React, {useState} from 'react';
import {Download, Share, PlusSquare, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white/20 text-xs font-bold text-white ring-1 ring-white/35 backdrop-blur-xs transition hover:bg-white/30 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-1.5' : 'px-3.5 py-2'
        }`}
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Install</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white/20 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/35 backdrop-blur-xs transition hover:bg-white/30 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Install</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-xs sm:items-center sm:p-4 no-print"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              className="w-full max-w-sm rounded-t-3xl bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:pb-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />
              <div className="flex items-start justify-between gap-3">
                <h2
                  id="ios-install-title"
                  className="text-base font-bold text-slate-900"
                >
                  Install on iPhone or iPad
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="-m-1 inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Add Malda Voter Directory to your home screen for full offline
                access.
              </p>
              <ol className="mt-4 space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-teal-700">
                    <Share className="h-4 w-4" />
                  </span>
                  <span>
                    Tap the <strong>Share</strong> icon in Safari toolbar.
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-teal-700">
                    <PlusSquare className="h-4 w-4" />
                  </span>
                  <span>
                    Scroll down and select <strong>Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 h-11 w-full rounded-xl bg-teal-700 text-sm font-semibold text-white transition hover:bg-teal-800 cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
