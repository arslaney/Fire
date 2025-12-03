
import React from 'react';
import { CurrencyRates } from '../types';
import { DollarSign, Euro, RefreshCw } from 'lucide-react';

interface CurrencyBarProps {
  rates: CurrencyRates;
  onChange: (newRates: CurrencyRates) => void;
  t: any;
}

const CurrencyBar: React.FC<CurrencyBarProps> = ({ rates, onChange, t }) => {
  
  // Auto-calculate parity when USD or EUR changes
  const handleRateChange = (field: keyof CurrencyRates, value: string) => {
    const numValue = parseFloat(value) || 0;
    const newRates = { ...rates, [field]: numValue };

    if (field === 'usd' || field === 'eur') {
        if (newRates.usd > 0) {
            newRates.parity = parseFloat((newRates.eur / newRates.usd).toFixed(4));
        }
    }
    
    onChange(newRates);
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 print:hidden">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center gap-2 text-green-700 font-semibold text-lg">
           <RefreshCw className="w-5 h-5" />
           <span>{t.currencyRates}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full md:w-auto">
          {/* USD Input */}
          <div className="flex items-center bg-green-50 px-3 py-2 rounded-lg border border-green-200">
            <DollarSign className="w-4 h-4 text-green-600 mr-2" />
            <label className="text-sm font-medium text-green-800 mr-2">{t.usd}</label>
            <input
              type="number"
              step="0.01"
              value={rates.usd}
              onChange={(e) => handleRateChange('usd', e.target.value)}
              className="w-24 bg-transparent font-bold text-gray-800 focus:outline-none text-right"
            />
            <span className="ml-2 text-xs text-green-600">{t.tl}</span>
          </div>

          {/* EUR Input */}
          <div className="flex items-center bg-green-50 px-3 py-2 rounded-lg border border-green-200">
            <Euro className="w-4 h-4 text-green-600 mr-2" />
            <label className="text-sm font-medium text-green-800 mr-2">{t.eur}</label>
            <input
              type="number"
              step="0.01"
              value={rates.eur}
              onChange={(e) => handleRateChange('eur', e.target.value)}
              className="w-24 bg-transparent font-bold text-gray-800 focus:outline-none text-right"
            />
            <span className="ml-2 text-xs text-green-600">{t.tl}</span>
          </div>

          {/* Parity Display */}
          <div className="flex items-center bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-200">
            <label className="text-sm font-medium text-yellow-800 mr-2">{t.parity}</label>
            <div className="w-24 font-bold text-gray-800 text-right">
              {rates.parity.toFixed(4)}
            </div>
            <span className="ml-2 text-xs text-yellow-600">€/$</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CurrencyBar;
