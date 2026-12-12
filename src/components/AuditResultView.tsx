import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileWarning,
  Lightbulb,
  Quote,
  Scale,
} from 'lucide-react';
import { useState } from 'react';
import type { AuditReport, RiskLevel } from '../types/audit';
import { formatCurrencyKzt } from '../utils/analyzer';

interface AuditResultViewProps {
  report: AuditReport;
  onOpenAppeal: () => void;
}

const RISK_META: Record<
  RiskLevel,
  {
    badgeBg: string;
    barColor: string;
    scoreColor: string;
    icon: typeof AlertOctagon;
  }
> = {
  high: {
    badgeBg: 'border-red-200 bg-red-50 text-red-800',
    barColor: 'bg-red-600',
    scoreColor: 'text-red-700',
    icon: AlertOctagon,
  },
  medium: {
    badgeBg: 'border-amber-200 bg-amber-50 text-amber-800',
    barColor: 'bg-amber-500',
    scoreColor: 'text-amber-700',
    icon: AlertTriangle,
  },
  low: {
    badgeBg: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    barColor: 'bg-emerald-600',
    scoreColor: 'text-emerald-700',
    icon: CheckCircle2,
  },
};

export function AuditResultView({ report, onOpenAppeal }: AuditResultViewProps) {
  const [downloaded, setDownloaded] = useState(false);
  const meta = RISK_META[report.riskLevel];
  const StatusIcon = meta.icon;

  const handleDownloadReport = () => {
    const redFlagsBlock =
      report.redFlags.length > 0
        ? report.redFlags
            .map(
              (flag, i) =>
                `${i + 1}. ${flag.title} [${flag.category}]\n` +
                `   Описание: ${flag.description}\n` +
                `   Цитата из документа: ${flag.quote}\n` +
                `   Совет проверяющему: ${flag.recommendation}`
            )
            .join('\n\n')
        : 'Нарушений и коррупционных индикаторов не выявлено.';

    const content = [
      'QORGAU AI • ЭКИБАСТУЗ — АНАЛИТИЧЕСКИЙ ОТЧЁТ АУДИТА ГОСЗАКУПКИ',
      '====================================================================',
      `Лот №: ${report.lotNumber}`,
      `Наименование: ${report.lotTitle}`,
      `Источник: ${report.sourceLabel}`,
      `Дата проверки: ${report.checkedAt}`,
      '--------------------------------------------------------------------',
      `ИНДЕКС КОРРУПЦИОННОГО РИСКА: ${report.riskIndex} / 100 (${report.statusLabel})`,
      `Заказчик: ${report.customer}`,
      `Бюджет лота: ${formatCurrencyKzt(report.lotBudget)}`,
      `Среднерыночная цена: ${formatCurrencyKzt(report.marketAveragePrice)}`,
      `Возможная переплата: ${formatCurrencyKzt(report.overpaymentAmount)} (${report.overpaymentPercent}%)`,
      '--------------------------------------------------------------------',
      'ВЫЯВЛЕННЫЕ КРАСНЫЕ ФЛАГИ:',
      '',
      redFlagsBlock,
      '',
      '====================================================================',
      'Дисклеймер: Сервис носит информационно-аналитический характер и помогает выявлять индикаторы риска для последующей ручной проверки.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Qorgau_AI_Otchet_${report.lotNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  return (
    <section aria-labelledby="audit-result-heading" className="space-y-6">
      {/* Общая карточка оценки */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7 print-clean">
        <div className="flex flex-col gap-5 border-b border-slate-100 pb-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-medium text-slate-700">Лот № {report.lotNumber}</span>
              <span aria-hidden="true">·</span>
              <span>{report.sourceLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{report.checkedAt}</span>
            </div>

            <h2
              id="audit-result-heading"
              className="mt-2 font-display text-xl font-bold text-slate-900 sm:text-2xl"
            >
              {report.lotTitle}
            </h2>

            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              {report.summary}
            </p>
          </div>

          <div className="w-full shrink-0 rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:w-72">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">Индекс риска</span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${meta.badgeBg}`}
              >
                <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {report.statusLabel}
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span className={`font-mono text-4xl font-bold tracking-tight ${meta.scoreColor}`}>
                {report.riskIndex}
              </span>
              <span className="font-mono text-sm font-medium text-slate-400">/ 100</span>
            </div>

            <div
              className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              aria-valuenow={report.riskIndex}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Индекс коррупционного риска: ${report.riskIndex} из 100`}
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${meta.barColor}`}
                style={{ width: `${report.riskIndex}%` }}
              />
            </div>
          </div>
        </div>

        {/* 4 мини-метрики в ряд */}
        <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border-b border-slate-100 pb-3 sm:border-b-0 sm:border-r sm:pr-4 sm:pb-0">
            <dt className="text-xs font-medium text-slate-500">Заказчик</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">{report.customer}</dd>
          </div>

          <div className="border-b border-slate-100 pb-3 lg:border-b-0 lg:border-r lg:pr-4 lg:pb-0">
            <dt className="text-xs font-medium text-slate-500">Бюджет лота</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
              {formatCurrencyKzt(report.lotBudget)}
            </dd>
          </div>

          <div className="border-b border-slate-100 pb-3 sm:border-b-0 sm:border-r sm:pr-4 sm:pb-0">
            <dt className="text-xs font-medium text-slate-500">Среднерыночная цена</dt>
            <dd className="mt-1 font-mono text-lg font-bold text-slate-700 tabular-nums">
              {formatCurrencyKzt(report.marketAveragePrice)}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500">Возможная переплата</dt>
            <dd
              className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                report.overpaymentPercent >= 20
                  ? 'text-red-700'
                  : report.overpaymentPercent >= 10
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              {formatCurrencyKzt(report.overpaymentAmount)}{' '}
              <span className="text-sm font-semibold">({report.overpaymentPercent}%)</span>
            </dd>
          </div>
        </dl>
      </div>

      {/* Список выявленных Красных флагов */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Выявленные «Красные флаги» ({report.redFlags.length})
          </h3>
          {report.redFlags.length > 0 && (
            <span className="text-xs font-medium text-slate-500">
              Сопоставлено с нормами Закона РК «О госзакупках»
            </span>
          )}
        </div>

        {report.redFlags.length === 0 ? (
          <div className="flex items-start gap-4 rounded-xl border border-emerald-200 bg-white p-5 sm:p-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h4 className="text-base font-semibold text-slate-900">
                Признаков ограничения конкуренции и завышения цен не выявлено
              </h4>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                В технической спецификации присутствуют допуски эквивалентов, сроки поставки
                соответствуют стандартным условиям, а плановая стоимость не превышает
                среднерыночный порог.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {report.redFlags.map((flag, index) => {
              const isHigh = flag.severity === 'high';
              return (
                <article
                  key={flag.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 print-clean"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                          isHigh ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        0{index + 1}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span>{flag.category}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-semibold ${
                              isHigh ? 'text-red-700' : 'text-amber-700'
                            }`}
                          >
                            {isHigh ? 'Критичный индикатор' : 'Требует проверки'}
                          </span>
                        </div>
                        <h4 className="mt-1 font-display text-base font-bold text-slate-900">
                          {flag.title}
                        </h4>
                      </div>
                    </div>

                    <span
                      className={`inline-flex w-fit shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                        isHigh
                          ? 'border-red-200 bg-red-50 text-red-700'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      <FileWarning className="h-3.5 w-3.5" aria-hidden="true" />
                      {isHigh ? 'Высокий приоритет' : 'Средний приоритет'}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{flag.description}</p>

                  <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                    <div className="flex items-start gap-2.5">
                      <Quote
                        className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs font-semibold text-slate-500">Цитата из документа</p>
                        <p className="mt-1 text-sm italic leading-relaxed text-slate-800">
                          {flag.quote}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Lightbulb
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs font-semibold text-emerald-800">
                          На что обратить внимание проверяющему
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-700">
                          {flag.recommendation}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Кнопки действий внизу отчёта */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between no-print">
        <div className="text-sm text-slate-600">
          Используйте выявленные индикаторы для камерального контроля или запроса в уполномоченные
          органы.
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:w-auto sm:whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
            <span>{downloaded ? 'Отчёт скачан' : 'Скачать отчёт'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAppeal}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:w-auto sm:whitespace-nowrap shrink-0"
          >
            <Scale className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Сформировать обращение в eOtinish / Антикор</span>
          </button>
        </div>
      </div>
    </section>
  );
}
