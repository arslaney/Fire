
export interface CurrencyRates {
  usd: number;
  eur: number;
  parity: number; // EUR/USD
}

export interface CoverageItem {
  id: string;
  name: string;
  value: number; // In Selected Currency
  category: 'PD' | 'BI' | 'Liability' | 'Other';
}

export type InsuranceRole = 'JERAN' | 'SEDAN';
export type CurrencyType = 'USD' | 'EUR' | 'TL';
export type Language = 'TR' | 'EN';

export interface PolicyParams {
  startDate: string;
  endDate: string;
  inflationRate: number; // Percentage
  newInvestmentRate: number; // Percentage
  retentionLimitEur: number; // My Company's Total Capacity in EUR
  role: InsuranceRole;
  currency: CurrencyType;
  customerName: string;
  policyHolderName: string;
  riskAddress: string;
}

export interface CalculationResult {
  // Input Currency Totals
  pdTotal: number;
  biTotal: number;
  liabilityTotal: number;
  inflationAmount: number;
  investmentAmount: number;
  
  // Converted Totals
  totalInputCurrency: number;
  grandTotalInputCurrency: number;
  grandTotalUSD: number;
  grandTotalEUR: number;
  
  // Capacity & Share Analysis
  effectiveCapacityEur: number; // Adjusted based on Jeran/Sedan
  maxSharePercent: number; // How much % of the risk we can write
  dayCount: number;

  // Retention Analysis
  retentionEUR: number;
  excedentEUR: number;
}