
import { CoverageItem, CurrencyRates, PolicyParams } from "./types";

export const INITIAL_RATES: CurrencyRates = {
  usd: 42.23,
  eur: 48.81,
  parity: 1.1558,
};

// Default items based on the provided image
export const DEFAULT_COVERAGES: CoverageItem[] = [
  { id: '1', name: 'Bina', value: 4309000, category: 'PD' },
  { id: '2', name: 'Makine-Tesisat', value: 5000000, category: 'PD' },
  { id: '3', name: 'Demirbaş', value: 1500000, category: 'PD' },
  { id: '4', name: 'İskele', value: 0, category: 'PD' },
  { id: '5', name: 'Emtea', value: 75000000, category: 'PD' },
  { id: '6', name: 'Emtea Abonman', value: 0, category: 'PD' },
  { id: '7', name: '3. Şahıs Emtea', value: 0, category: 'PD' },
  { id: '8', name: 'Dekorasyon', value: 3000000, category: 'PD' },
  { id: '9', name: 'Kasa', value: 3600, category: 'PD' },
  { id: '10', name: 'Komşuluk Mesuliyet', value: 2287273, category: 'Liability' },
  { id: '11', name: 'Kiracı Malik Mesuliyet', value: 0, category: 'Liability' },
  { id: '12', name: 'Kar Kaybı', value: 0, category: 'BI' },
  { id: '13', name: 'Kira Kaybı', value: 0, category: 'BI' },
  { id: '14', name: 'Alternatif İşyeri Masrafları', value: 100000, category: 'BI' },
  { id: '15', name: 'İş Durması', value: 0, category: 'BI' },
];

export const DEFAULT_PARAMS: PolicyParams = {
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
  inflationRate: 0,
  newInvestmentRate: 10,
  retentionLimitEur: 7500000,
  role: 'JERAN', // Default to Leader
  currency: 'USD',
  customerName: '',
  policyHolderName: '',
  riskAddress: '',
};