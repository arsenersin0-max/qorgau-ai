import { FileText, Link2, ShieldAlert, Sparkles, Upload } from 'lucide-react';
import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import type { InputMode, PresetLot, RiskLevel } from '../types/audit';

interface AuditInputPanelProps {
  mode: InputMode;
  onModeChange: (mode: InputMode) => void;
  textValue: string;
  onTextChange: (value: string) => void;
  urlValue: string;
  onUrlChange: (value: string) => void;
  selectedFile: { name: string; size: number; content: string } | null;
  onFileSelect: (file: { name: string; size: number; content: string } | null) => void;
  validationError: string | null;
  isAnalyzing: boolean;
  activePresetId: string | null;
  presets: PresetLot[];
  onRunAudit: () => void;
  onSelectPreset: (preset: PresetLot) => void;
}

const RISK_STYLES: Record<RiskLevel, string> = {
  high: 'bg-red-50 text-red-700 border-red-200',
  medium: 'bg-amber-50 text-amber-800 border-amber-200',
  low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export function AuditInputPanel({
  mode,
  onModeChange,
  textValue,
  onTextChange,
  urlValue,
  onUrlChange,
  selectedFile,
  onFileSelect,
  validationError,
  isAnalyzing,
  activePresetId,
  presets,
  onRunAudit,
  onSelectPreset,
}: AuditInputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    let content = '';
    if (file.type.startsWith('text/') || file.name.toLowerCase().endsWith('.txt')) {
      content = await file.text();
    } else {
      // Extract readable ASCII/UTF-8 text snippets if available, safely ignoring binary noise
      try {
        const buffer = await file.arrayBuffer();
        const decoded = new TextDecoder('utf-8', { fatal: false }).decode(buffer);
        const readableChunks = decoded.match(/[А-Яа-яЁёA-Za-z0-9₸.,:;()«»"\s-]{12,}/g);
        content = readableChunks ? readableChunks.join(' ').slice(0, 6000) : '';
      } catch {
        content = '';
      }
    }

    onFileSelect({
      name: file.name,
      size: file.size,
      content,
    });
  };

  return (
    <section
      aria-labelledby="audit-workspace-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7 no-print"
    >
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2
            id="audit-workspace-heading"
            className="font-display text-lg font-bold text-slate-900 sm:text-xl"
          >
            Проверка конкурсной документации
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Вставьте техспецификацию, укажите лот с портала или загрузите смету для поиска
            коррупционных индикаторов.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Режим загрузки данных"
          className="inline-flex w-full flex-col gap-1 rounded-lg bg-slate-100 p-1 sm:w-fit sm:flex-row"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'text'}
            onClick={() => onModeChange('text')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'text'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Вставить текст ТЗ / сметы
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'url'}
            onClick={() => onModeChange('url')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'url'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            Ссылка на goszakup.gov.kz
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'file'}
            onClick={() => onModeChange('file')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'file'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Загрузить PDF/TXT файл
          </button>
        </div>
      </div>

      <div className="mt-5">
        {mode === 'text' && (
          <div>
            <label
              htmlFor="tz-text-input"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Текст технической спецификации или выписки из сметы
            </label>
            <textarea
              id="tz-text-input"
              rows={5}
              value={textValue}
              onChange={(e) => onTextChange(e.target.value)}
              placeholder="Например: Заказчик ГУ «Отдел ЖКХ г. Экибастуза». Поставка оборудования исключительно оригинал без эквивалентов. Бюджет: 48 500 000 тенге. Срок поставки — 3 дня..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900/15"
            />
          </div>
        )}

        {mode === 'url' && (
          <div>
            <label
              htmlFor="goszakup-url-input"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Прямая ссылка на объявление или лот на портале государственных закупок
            </label>
            <input
              id="goszakup-url-input"
              type="url"
              value={urlValue}
              onChange={(e) => onUrlChange(e.target.value)}
              placeholder="https://goszakup.gov.kz/ru/announce/index/68492014"
              className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900/15"
            />
            <p className="mt-2 text-xs text-slate-500">
              Поддерживаются ссылки вида goszakup.gov.kz/ru/announce/index/... и v3bl.goszakup.gov.kz
            </p>
          </div>
        )}

        {mode === 'file' && (
          <div>
            <label
              htmlFor="audit-file-input"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Документ технической спецификации или сметы (.PDF, .TXT)
            </label>
            <div className="flex flex-col items-center justify-between gap-4 rounded-lg border border-dashed border-slate-300 bg-slate-50/60 px-5 py-6 sm:flex-row">
              <div className="flex items-center gap-3 text-left">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-200/70 text-slate-700">
                  <Upload className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  {selectedFile ? (
                    <>
                      <p className="text-sm font-semibold text-slate-900">{selectedFile.name}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {(selectedFile.size / 1024).toFixed(1)} КБ · Готов к анализу
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-slate-800">
                        Выберите файл ТЗ или локальной сметы
                      </p>
                      <p className="text-xs text-slate-500">
                        Форматы PDF или TXT, текстовые сметы проверяются построчно
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  id="audit-file-input"
                  type="file"
                  accept=".pdf,.txt,application/pdf,text/plain"
                  onChange={handleFileChange}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  {selectedFile ? 'Заменить файл' : 'Выбрать файл'}
                </button>
              </div>
            </div>
          </div>
        )}

        {validationError && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={onRunAudit}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            {isAnalyzing ? 'Выполняется аудит...' : 'Проверить лот с ИИ'}
          </button>

          <span className="text-xs text-slate-500">
            Сверка с базой средних цен Павлодарской области и нормами ст. 21 Закона РК «О ГЗ»
          </span>
        </div>
      </div>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-xs font-semibold tracking-wide text-slate-500">
          Протестировать на реальных примерах (г. Экибастуз)
        </p>

        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {presets.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isAnalyzing}
                onClick={() => onSelectPreset(preset)}
                className={`group flex flex-col justify-between rounded-lg border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 disabled:opacity-60 ${
                  isActive
                    ? 'border-blue-900 bg-blue-50/40'
                    : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 group-hover:text-blue-950">
                    {preset.buttonTitle}
                  </span>
                  <span
                    className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${RISK_STYLES[preset.riskLevel]}`}
                  >
                    {preset.riskBadgeLabel}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                  <span className="font-mono font-medium text-slate-700">{preset.budgetLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>Лот № {preset.report.lotNumber}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
