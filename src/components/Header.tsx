import type { AuditStats } from '../types/audit';

interface HeaderProps {
  stats: AuditStats;
}

export function Header({ stats }: HeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white no-print">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="flex items-start gap-3.5 sm:items-center">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-emerald-400"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-6 w-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
              Qorgau AI <span className="text-emerald-700">• Экибастуз</span>
            </h1>
            <p className="mt-0.5 text-sm text-slate-600">
              Умный аудит госзакупок и технических спецификаций за 30 секунд
            </p>
          </div>
        </div>

        <div
          className="inline-flex w-fit shrink-0 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 tabular-nums sm:text-sm"
          aria-label="Статистика проверок"
        >
          <span>
            Проверено лотов:{' '}
            <strong className="font-mono font-semibold text-slate-900">{stats.checkedLots}</strong>
          </span>
          <span className="text-slate-300" aria-hidden="true">
            |
          </span>
          <span>
            Выявлено рисков:{' '}
            <strong className="font-mono font-semibold text-emerald-700">
              {stats.detectedRisks}
            </strong>
          </span>
        </div>
      </div>
    </header>
  );
}
