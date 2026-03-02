/**
 * Listed company One Pager type definitions
 */
export interface OnePager {
  /** Company name */
  companyName: string;
  /** Stock code (if available) */
  stockCode?: string;
  /** Business overview */
  business: BusinessOverview;
  /** Financial summary */
  financial: FinancialSummary;
  /** Highlights */
  highlights: string[];
  /** Risks */
  risks: string[];
  /** Generation timestamp */
  generatedAt: string;
}

export interface BusinessOverview {
  /** Main business description */
  mainBusiness: string;
  /** Core products/services */
  coreProducts: string[];
  /** Market positioning */
  marketPosition: string;
  /** Competitive advantage */
  competitiveAdvantage: string;
}

export interface FinancialSummary {
  /** Revenue (100M CNY) */
  revenue?: number;
  /** Revenue YoY growth */
  revenueGrowth?: string;
  /** Net profit (100M CNY) */
  netProfit?: number;
  /** Net profit YoY growth */
  profitGrowth?: string;
  /** Gross margin */
  grossMargin?: string;
  /** Net margin */
  netMargin?: string;
  /** ROE */
  roe?: string;
  /** EPS */
  eps?: number;
  /** Debt ratio */
  debtRatio?: string;
  /** Operating cash flow (100M CNY) */
  operatingCashFlow?: number;
  /** Note / data source */
  note?: string;
}
