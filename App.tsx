
import React, { useState, useEffect } from 'react';
import { CoverageItem, CurrencyRates, PolicyParams, CalculationResult, Language } from './types';
import { DEFAULT_COVERAGES, DEFAULT_PARAMS, INITIAL_RATES } from './constants';
import { translations } from './translations';
import CurrencyBar from './components/CurrencyBar';
import CoverageInput from './components/CoverageInput';
import CapacityCalculator from './components/CapacityCalculator';
import { ShieldCheck, FileSpreadsheet, FileText, Printer, Globe } from 'lucide-react';

const App: React.FC = () => {
  // State Management
  const [language, setLanguage] = useState<Language>('TR');
  const [rates, setRates] = useState<CurrencyRates>(INITIAL_RATES);
  const [coverages, setCoverages] = useState<CoverageItem[]>(DEFAULT_COVERAGES);
  const [params, setParams] = useState<PolicyParams>(DEFAULT_PARAMS);
  const [results, setResults] = useState<CalculationResult>({
      pdTotal: 0, biTotal: 0, liabilityTotal: 0,
      inflationAmount: 0, investmentAmount: 0,
      totalInputCurrency: 0, grandTotalInputCurrency: 0,
      grandTotalUSD: 0, grandTotalEUR: 0,
      effectiveCapacityEur: 0, maxSharePercent: 0,
      dayCount: 0,
      retentionEUR: 0,
      excedentEUR: 0
  });

  const t = translations[language];

  // Calculation Logic
  useEffect(() => {
    // 1. Base Totals (in Input Currency)
    const pdTotal = coverages.filter(c => c.category === 'PD').reduce((acc, curr) => acc + curr.value, 0);
    const biTotal = coverages.filter(c => c.category === 'BI').reduce((acc, curr) => acc + curr.value, 0);
    const liabilityTotal = coverages.filter(c => c.category === 'Liability').reduce((acc, curr) => acc + curr.value, 0);
    const otherTotal = coverages.filter(c => c.category === 'Other').reduce((acc, curr) => acc + curr.value, 0);
    
    const rawTotalInput = pdTotal + biTotal + liabilityTotal + otherTotal;

    // 2. Adjustments (New Investment & Inflation)
    const investmentAmount = rawTotalInput * (params.newInvestmentRate / 100);
    const subTotalWithInvestment = rawTotalInput + investmentAmount;
    
    const inflationAmount = subTotalWithInvestment * (params.inflationRate / 100);
    
    const grandTotalInputCurrency = subTotalWithInvestment + inflationAmount;
    
    // 3. Currency Conversion
    let grandTotalUSD = 0;
    let grandTotalEUR = 0;

    if (params.currency === 'USD') {
        grandTotalUSD = grandTotalInputCurrency;
        grandTotalEUR = rates.parity > 0 ? grandTotalUSD / rates.parity : 0;
    } else if (params.currency === 'EUR') {
        grandTotalEUR = grandTotalInputCurrency;
        grandTotalUSD = grandTotalEUR * rates.parity;
    } else if (params.currency === 'TL') {
        grandTotalUSD = rates.usd > 0 ? grandTotalInputCurrency / rates.usd : 0;
        grandTotalEUR = rates.eur > 0 ? grandTotalInputCurrency / rates.eur : 0;
    }

    // 4. Role & Share Calculation
    // Jeran = 100% of Retention Limit, Sedan = 50% of Retention Limit
    const effectiveCapacityEur = params.role === 'JERAN' 
        ? params.retentionLimitEur 
        : params.retentionLimitEur * 0.5;

    // Share Percentage = Effective Capacity / Total Risk (EUR)
    const maxSharePercent = grandTotalEUR > 0 ? (effectiveCapacityEur / grandTotalEUR) * 100 : 0;

    // Retention & Excedent Calculation
    const retentionEUR = Math.min(grandTotalEUR, effectiveCapacityEur);
    const excedentEUR = Math.max(0, grandTotalEUR - effectiveCapacityEur);

    // 5. Day Calculation
    const start = new Date(params.startDate);
    const end = new Date(params.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const dayCount = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

    setResults({
        pdTotal,
        biTotal,
        liabilityTotal,
        inflationAmount,
        investmentAmount,
        totalInputCurrency: rawTotalInput,
        grandTotalInputCurrency,
        grandTotalUSD,
        grandTotalEUR,
        effectiveCapacityEur,
        maxSharePercent,
        dayCount,
        retentionEUR,
        excedentEUR
    });

  }, [coverages, params, rates]);

  // Export Functions
  const handlePrint = () => {
    window.print();
  };

  const getStyledExportHTML = (title: string) => {
    const currency = params.currency;
    return `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>${title}</title>
        <style>
          body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 11pt; color: #1f2937; }
          table { border-collapse: collapse; width: 100%; margin-bottom: 20px; }
          th, td { border: 1px solid #e5e7eb; padding: 8px 12px; text-align: left; }
          th { background-color: #fbbf24; color: #111827; font-weight: bold; }
          .section-title { font-size: 14pt; font-weight: bold; margin-top: 20px; margin-bottom: 10px; color: #111827; border-bottom: 2px solid #fbbf24; padding-bottom: 5px; }
          .total-row { font-weight: bold; background-color: #f3f4f6; }
          .highlight { color: #2563eb; font-weight: bold; }
          .currency-val { font-family: 'Consolas', monospace; text-align: right; }
          .meta-info { margin-bottom: 20px; font-size: 10pt; color: #6b7280; background-color: #f9fafb; padding: 10px; border: 1px solid #e5e7eb; }
          .customer-info { margin-bottom: 20px; border: 1px solid #e5e7eb; padding: 10px; background-color: #f0f9ff; }
          .share-box { background-color: #111827; color: white; padding: 15px; text-align: center; margin-bottom: 20px; }
          .share-percent { font-size: 24pt; font-weight: bold; color: #fbbf24; }
        </style>
      </head>
      <body>
        <h1 style="color: #1f2937; border-bottom: 3px solid #2563eb; padding-bottom: 10px;">${title}</h1>
        
        <div class="meta-info">
          <p><strong>${t.date}:</strong> ${new Date().toLocaleDateString(language === 'TR' ? 'tr-TR' : 'en-US')} | <strong>${t.currency}:</strong> ${currency} | <strong>${t.role}:</strong> ${params.role}</p>
          <p><strong>${t.currencyRates}:</strong> ${t.usd} ${rates.usd} TL | ${t.eur} ${rates.eur} TL | ${t.parity} ${rates.parity}</p>
          <p><strong>${t.period}:</strong> ${params.startDate} - ${params.endDate} (${results.dayCount} ${t.day})</p>
        </div>
        
        <div class="customer-info">
             <p><strong>${t.insured}:</strong> ${params.customerName || '-'}</p>
             <p><strong>${t.policyHolder}:</strong> ${params.policyHolderName || '-'}</p>
             <p><strong>${t.riskAddress}:</strong> ${params.riskAddress || '-'}</p>
        </div>

        <div class="share-box">
             <div style="font-size: 10pt; text-transform: uppercase;">${t.maxShare}</div>
             <div class="share-percent">%${results.maxSharePercent.toFixed(2)}</div>
             <div style="font-size: 9pt; color: #9ca3af;">${t.totalRiskContext.replace('{val}', results.grandTotalEUR.toLocaleString())}</div>
        </div>

        <div class="section-title">${t.section1}</div>
        <table>
          <tr>
            <th style="width: 40%">${t.titleCol}</th>
            <th style="width: 30%; text-align:right">${t.amountCol} (${currency})</th>
            <th style="width: 30%; text-align:right">${t.eurEqCol}</th>
          </tr>
          <tr>
            <td>${t.totalSumInsured}</td>
            <td class="currency-val">${results.grandTotalInputCurrency.toLocaleString()}</td>
            <td class="currency-val">${results.grandTotalEUR.toLocaleString()}</td>
          </tr>
           <tr>
            <td>${t.availableCapacity} (${params.role})</td>
            <td class="currency-val">-</td>
            <td class="currency-val highlight">${results.effectiveCapacityEur.toLocaleString()}</td>
          </tr>
           <tr>
            <td>${t.retention}</td>
            <td class="currency-val">-</td>
            <td class="currency-val">${results.retentionEUR.toLocaleString()}</td>
          </tr>
           <tr>
            <td>${t.excedent}</td>
            <td class="currency-val">-</td>
            <td class="currency-val">${results.excedentEUR.toLocaleString()}</td>
          </tr>
        </table>

        <div class="section-title">${t.section2}</div>
        <table>
           <tr><th style="background-color: #f3f4f6;">${t.itemCol}</th><th style="background-color: #f3f4f6; text-align:right">${t.amountCol} (${currency})</th></tr>
           <tr><td>${t.pd}</td><td class="currency-val">${results.pdTotal.toLocaleString()}</td></tr>
           <tr><td>${t.bi}</td><td class="currency-val">${results.biTotal.toLocaleString()}</td></tr>
           <tr><td>${t.liability}</td><td class="currency-val">${results.liabilityTotal.toLocaleString()}</td></tr>
           <tr><td>+ ${t.newInvestments} (%${params.newInvestmentRate})</td><td class="currency-val">${results.investmentAmount.toLocaleString()}</td></tr>
           <tr><td>+ ${t.inflation} (%${params.inflationRate})</td><td class="currency-val">${results.inflationAmount.toLocaleString()}</td></tr>
           <tr class="total-row" style="background-color: #fbbf24;"><td>${t.grandTotal}</td><td class="currency-val">${results.grandTotalInputCurrency.toLocaleString()}</td></tr>
        </table>

        <div class="section-title">${t.section3}</div>
        <table>
          <thead>
            <tr>
              <th>${t.categoryCol}</th>
              <th>${t.nameHeader}</th>
              <th style="text-align:right">${t.valueHeader} (${currency})</th>
            </tr>
          </thead>
          <tbody>
            ${coverages.map(c => `
              <tr>
                <td>${c.category}</td>
                <td>${c.name}</td>
                <td class="currency-val">${c.value.toLocaleString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;
  };

  const handleExportExcel = () => {
    const htmlContent = getStyledExportHTML(t.appTitle);
    const blob = new Blob(['\ufeff', htmlContent], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Capacity_Report_${new Date().toISOString().slice(0,10)}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportWord = () => {
    const htmlContent = getStyledExportHTML(t.appTitle);
    const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Capacity_Report_${new Date().toISOString().slice(0,10)}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-12 print:bg-white print:pb-0">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="bg-blue-600 p-2 rounded text-white">
                    <ShieldCheck size={24} />
                </div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight">Sigorta<span className="text-blue-600">Pro</span> {language === 'EN' ? 'Capacity' : 'Kapasite'}</h1>
            </div>
            
            <div className="flex items-center gap-2">
                
                {/* Language Switcher */}
                <div className="flex items-center bg-gray-100 rounded-lg p-1 mr-2 border border-gray-200">
                    <button 
                        onClick={() => setLanguage('TR')}
                        className={`px-3 py-1 text-xs font-bold rounded transition-all ${language === 'TR' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        TR
                    </button>
                    <button 
                        onClick={() => setLanguage('EN')}
                        className={`px-3 py-1 text-xs font-bold rounded transition-all ${language === 'EN' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        EN
                    </button>
                </div>

                <button 
                    onClick={handleExportExcel}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 transition-colors"
                >
                    <FileSpreadsheet size={16} /> <span className="hidden sm:inline">{t.excel}</span>
                </button>
                <button 
                    onClick={handleExportWord}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors"
                >
                    <FileText size={16} /> <span className="hidden sm:inline">{t.word}</span>
                </button>
                <button 
                    onClick={handlePrint}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
                >
                    <Printer size={16} /> <span className="hidden sm:inline">{t.print}</span>
                </button>
            </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:p-0 print:max-w-none">
        
        {/* Currency Section */}
        <div className="print:hidden relative mb-6">
            <div className="absolute top-2 right-2 text-xs text-gray-400 font-mono"></div>
             <CurrencyBar rates={rates} onChange={setRates} t={t} />
        </div>
        
        {/* Print Only Rates Summary */}
        <div className="hidden print:flex justify-between items-center mb-6 p-4 border border-gray-300 rounded bg-gray-50 text-sm">
             <div className="font-bold">{t.currencyRates}</div>
             <div>{t.usd} <strong>{rates.usd}</strong> TL</div>
             <div>{t.eur} <strong>{rates.eur}</strong> TL</div>
             <div>{t.parity} <strong>{rates.parity}</strong></div>
        </div>


        <div className="space-y-8">
            
            {/* SECTION 1: Capacity Calculator (Top) */}
            <div className="print:break-before-auto">
                <CapacityCalculator results={results} params={params} onParamChange={setParams} t={t} />
            </div>

             {/* SECTION 2: Coverage Input (Bottom) */}
             <div className="print:mb-6">
                <CoverageInput 
                    items={coverages} 
                    currency={params.currency}
                    onChange={setCoverages} 
                    onCurrencyChange={(curr) => setParams({...params, currency: curr})}
                    t={t}
                />
            </div>

        </div>

      </main>
    </div>
  );
};

export default App;