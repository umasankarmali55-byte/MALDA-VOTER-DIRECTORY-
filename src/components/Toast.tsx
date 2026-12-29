import React from 'react';
import {CheckCircle2, AlertCircle} from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export const Toast: React.FC<ToastProps> = ({toast}) => {
  if (!toast) return null;

  const isError = toast.tone === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 px-4 md:bottom-6"
    >
      <div
        className={`flex max-w-sm items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium shadow-lg ${
          isError
            ? 'bg-red-700 text-white'
            : 'bg-slate-900 text-white'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-red-200" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-300" />
        )}
        <span>{toast.text}</span>
      </div>
    </div>
  );
};
