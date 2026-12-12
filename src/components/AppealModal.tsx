import { Check, Copy, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AuditReport } from '../types/audit';
import { generateAppealLetter } from '../utils/analyzer';

interface AppealModalProps {
  report: AuditReport;
  isOpen: boolean;
  onClose: () => void;
}

export function AppealModal({ report, isOpen, onClose }: AppealModalProps) {
  const [copied, setCopied] = useState(false);
  const appealText = generateAppealLetter(report);

  useEffect(() => {
    if (!isOpen) return;
    setCopied(false);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(appealText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback selection copy
      const textarea = document.getElementById('appeal-letter-textarea') as HTMLTextAreaElement | null;
      if (textarea) {
        textarea.select();
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-[1px] no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="appeal-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2 id="appeal-modal-title" className="font-display text-lg font-bold text-slate-900">
              Обращение в eOtinish / Антикоррупционную службу
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Лот № {report.lotNumber} · Готовый шаблон жалобы для подачи в ДВГА или Антикор
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно обращения"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          <label htmlFor="appeal-letter-textarea" className="sr-only">
            Текст обращения в eOtinish
          </label>
          <textarea
            id="appeal-letter-textarea"
            readOnly
            rows={15}
            value={appealText}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-800 focus:border-blue-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span className="text-xs text-slate-500">
            Перед отправкой приложите скриншоты или смету лота в личном кабинете eOtinish.
          </span>

          <div className="flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              Закрыть
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-950 whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  Текст скопирован
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Скопировать текст
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
