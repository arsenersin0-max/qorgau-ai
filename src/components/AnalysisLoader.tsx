import { CheckCircle2, Loader2 } from 'lucide-react';

interface AnalysisLoaderProps {
  activeStep: number;
}

const STEPS = [
  'Читаем техспецификацию и сметные позиции...',
  'Сверяем расценки с рыночными ценами Павлодарской области...',
  'Ищем ограничения конкуренции и скрытые требования...',
];

export function AnalysisLoader({ activeStep }: AnalysisLoaderProps) {
  return (
    <section
      aria-live="polite"
      aria-label="Идёт анализ закупки"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-700" aria-hidden="true" />
        <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
          ИИ-аудит лота выполняется...
        </h2>
      </div>

      <div className="mt-5 space-y-3">
        {STEPS.map((label, index) => {
          const isCompleted = index < activeStep;
          const isCurrent = index === activeStep;
          return (
            <div
              key={label}
              className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors ${
                isCurrent
                  ? 'border-blue-200 bg-blue-50/50 font-medium text-slate-900'
                  : isCompleted
                  ? 'border-emerald-200 bg-emerald-50/40 text-emerald-900'
                  : 'border-slate-100 bg-slate-50/50 text-slate-400'
              }`}
            >
              {isCompleted ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : isCurrent ? (
                <Loader2
                  className="h-4 w-4 shrink-0 animate-spin text-blue-900"
                  aria-hidden="true"
                />
              ) : (
                <span
                  className="h-4 w-4 shrink-0 rounded-full border border-slate-300"
                  aria-hidden="true"
                />
              )}
              <span>{label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
