export type InputMode = 'text' | 'url' | 'file';

export type RiskLevel = 'high' | 'medium' | 'low';

export interface RedFlag {
  id: string;
  title: string;
  severity: RiskLevel;
  category: string;
  description: string;
  quote: string;
  recommendation: string;
}

export interface AuditReport {
  id: string;
  lotNumber: string;
  lotTitle: string;
  sourceLabel: string;
  checkedAt: string;
  riskIndex: number;
  riskLevel: RiskLevel;
  statusLabel: string;
  summary: string;
  customer: string;
  lotBudget: number;
  marketAveragePrice: number;
  overpaymentAmount: number;
  overpaymentPercent: number;
  redFlags: RedFlag[];
}

export interface PresetLot {
  id: string;
  buttonTitle: string;
  budgetLabel: string;
  riskBadgeLabel: string;
  riskLevel: RiskLevel;
  sampleText: string;
  report: AuditReport;
}

export interface AuditStats {
  checkedLots: number;
  detectedRisks: number;
}
