import { useEffect, useRef, useState } from 'react';
import { AnalysisLoader } from './components/AnalysisLoader';
import { AppealModal } from './components/AppealModal';
import { AuditInputPanel } from './components/AuditInputPanel';
import { AuditResultView } from './components/AuditResultView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { EKIBASTUZ_PRESETS } from './data/presets';
import type { AuditReport, AuditStats, InputMode, PresetLot } from './types/audit';
import { analyzeCustomProcurement, isValidGoszakupUrl } from './utils/analyzer';

export default function App() {
  const [mode, setMode] = useState<InputMode>('text');
  const [textValue, setTextValue] = useState('');
  const [urlValue, setUrlValue] = useState('');
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    size: number;
    content: string;
  } | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [isAppealModalOpen, setIsAppealModalOpen] = useState(false);

  const [stats, setStats] = useState<AuditStats>({
    checkedLots: 142,
    detectedRisks: 29,
  });

  const timersRef = useRef<number[]>([]);
  const resultAnchorRef = useRef<HTMLDivElement>(null);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const runWithAnimation = (produceReport: () => AuditReport) => {
    clearTimers();
    setValidationError(null);
    setIsAnalyzing(true);
    setAnalysisStep(0);

    const t1 = window.setTimeout(() => setAnalysisStep(1), 450);
    const t2 = window.setTimeout(() => setAnalysisStep(2), 950);
    const t3 = window.setTimeout(() => {
      const nextReport = produceReport();
      setReport(nextReport);
      setIsAnalyzing(false);
      setStats((prev) => ({
        checkedLots: prev.checkedLots + 1,
        detectedRisks:
          nextReport.redFlags.length > 0 ? prev.detectedRisks + 1 : prev.detectedRisks,
      }));
      window.requestAnimationFrame(() => {
        resultAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }, 1500);

    timersRef.current = [t1, t2, t3];
  };

  const handleModeChange = (nextMode: InputMode) => {
    setMode(nextMode);
    setValidationError(null);
  };

  const handleRunCustomAudit = () => {
    if (mode === 'text' && textValue.trim().length < 10) {
      setValidationError(
        'Введите текст технической спецификации или сметы (минимум 10 символов) либо выберите пример ниже.'
      );
      return;
    }

    if (mode === 'url' && !isValidGoszakupUrl(urlValue)) {
      setValidationError(
        'Укажите корректную ссылку на лот или объявление с домена goszakup.gov.kz.'
      );
      return;
    }

    if (mode === 'file' && !selectedFile) {
      setValidationError('Прикрепите PDF или TXT файл с технической спецификацией или сметой.');
      return;
    }

    setActivePresetId(null);
    runWithAnimation(() =>
      analyzeCustomProcurement({
        mode,
        text: textValue,
        url: urlValue,
        fileName: selectedFile?.name,
        fileContent: selectedFile?.content,
      })
    );
  };

  const handleSelectPreset = (preset: PresetLot) => {
    setMode('text');
    setTextValue(preset.sampleText);
    setActivePresetId(preset.id);
    runWithAnimation(() => preset.report);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header stats={stats} />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <AuditInputPanel
          mode={mode}
          onModeChange={handleModeChange}
          textValue={textValue}
          onTextChange={(value) => {
            setTextValue(value);
            if (validationError) setValidationError(null);
          }}
          urlValue={urlValue}
          onUrlChange={(value) => {
            setUrlValue(value);
            if (validationError) setValidationError(null);
          }}
          selectedFile={selectedFile}
          onFileSelect={(file) => {
            setSelectedFile(file);
            if (validationError) setValidationError(null);
          }}
          validationError={validationError}
          isAnalyzing={isAnalyzing}
          activePresetId={activePresetId}
          presets={EKIBASTUZ_PRESETS}
          onRunAudit={handleRunCustomAudit}
          onSelectPreset={handleSelectPreset}
        />

        <div ref={resultAnchorRef} className="scroll-mt-4">
          {isAnalyzing && <AnalysisLoader activeStep={analysisStep} />}
          {!isAnalyzing && report && (
            <AuditResultView
              report={report}
              onOpenAppeal={() => setIsAppealModalOpen(true)}
            />
          )}
        </div>
      </main>

      <Footer />

      {report && (
        <AppealModal
          report={report}
          isOpen={isAppealModalOpen}
          onClose={() => setIsAppealModalOpen(false)}
        />
      )}
    </div>
  );
}
