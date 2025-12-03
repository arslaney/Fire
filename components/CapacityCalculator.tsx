
import React from 'react';
import { CalculationResult, PolicyParams } from '../types';
import { Crown, Shield, Users, User, Building, MapPin } from 'lucide-react';

interface CapacityCalculatorProps {
  results: CalculationResult;
  params: PolicyParams;
  onParamChange: (params: PolicyParams) => void;
  t: any;
}

const CapacityCalculator: React.FC<CapacityCalculatorProps> = ({ results, params, onParamChange, t }) => {

  const formatCurrency = (val: number, currency: string) => {
    const currencyCode = currency === 'TL' ? 'TRY' : currency;
    return new Intl.NumberFormat('en-US', { 
        style: 'currency', 
        currency: currencyCode,
        maximumFractionDigits: 0 
    }).format(val);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 break-inside-avoid">
      
      {/* Parameters & Calculation Details */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden break-inside-avoid">
        <div className="bg-yellow-400 px-6 py-3">
           <h2 className="font-bold text-gray-900 uppercase tracking-wide">{t.capacityTitle}</h2>
        </div>
        
        <div className="p-6 space-y-6">
            
            {/* Date Selection */}
            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-100">
                <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">{t.startDate}</label>
                    <input 
                        type="date" 
                        value={params.startDate}
                        onChange={(e) => onParamChange({...params, startDate: e.target.value})}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none"
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">{t.endDate}</label>
                    <input 
                        type="date" 
                        value={params.endDate}
                        onChange={(e) => onParamChange({...params, endDate: e.target.value})}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none"
                    />
                </div>
                <div className="col-span-2 text-xs text-right text-gray-500">
                    {t.duration}: <span className="font-bold text-gray-800">{results.dayCount} {t.day}</span>
                </div>
            </div>

            {/* Calculations Table */}
            <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                    <span className="text-gray-600">{t.pd}</span>
                    <span className="font-mono text-gray-800">{formatCurrency(results.pdTotal, params.currency)}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-gray-600">{t.bi}</span>
                    <span className="font-mono text-gray-800">{formatCurrency(results.biTotal, params.currency)}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-gray-600">{t.liability}</span>
                    <span className="font-mono text-gray-800">{formatCurrency(results.liabilityTotal, params.currency)}</span>
                </div>

                {/* Adjustments */}
                <div className="flex justify-between items-center pt-2 border-t border-dashed border-gray-200">
                    <div className="flex items-center gap-2">
                         <span className="text-gray-700 font-medium">{t.newInvestments}</span>
                         <div className="relative">
                            <input 
                                type="number" 
                                className="w-12 text-center border border-gray-300 rounded text-xs py-1"
                                value={params.newInvestmentRate}
                                onChange={(e) => onParamChange({...params, newInvestmentRate: Number(e.target.value)})}
                            />
                            <span className="absolute right-4 top-1 text-xs text-gray-400">%</span>
                         </div>
                    </div>
                    <span className="font-mono text-green-600">+{formatCurrency(results.investmentAmount, params.currency)}</span>
                </div>

                 <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                         <span className="text-gray-700 font-medium">{t.inflation}</span>
                         <input 
                             type="number" 
                             className="w-12 text-center border border-gray-300 rounded text-xs py-1"
                             value={params.inflationRate}
                             onChange={(e) => onParamChange({...params, inflationRate: Number(e.target.value)})}
                         />
                    </div>
                    <span className="font-mono text-green-600">+{formatCurrency(results.inflationAmount, params.currency)}</span>
                </div>
            </div>

            {/* Grand Totals */}
            <div className="bg-gray-50 p-4 rounded-lg space-y-2 border border-gray-200">
                <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-700">{t.totalSumInsured}</span>
                    <span className="font-bold text-xl text-gray-900">{formatCurrency(results.grandTotalInputCurrency, params.currency)}</span>
                </div>
                <div className="flex justify-between items-center border-t border-gray-200 pt-2">
                    <span className="text-sm text-gray-500">{t.equivalentEur}</span>
                    <span className="font-bold text-lg text-gray-700">{formatCurrency(results.grandTotalEUR, 'EUR')}</span>
                </div>
            </div>

        </div>
      </div>

      {/* Role & Share Summary */}
      <div className="flex flex-col gap-6 break-inside-avoid">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex-1 flex flex-col">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2 flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                {t.shareAnalysis}
            </h3>

            {/* Role Selection */}
            <div className="grid grid-cols-2 gap-4 mb-6 no-print">
                <button
                    onClick={() => onParamChange({...params, role: 'JERAN'})}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all ${
                        params.role === 'JERAN' 
                        ? 'border-blue-600 bg-blue-50 text-blue-700' 
                        : 'border-gray-200 hover:border-blue-300 text-gray-600'
                    }`}
                >
                    <Crown className="w-6 h-6 mb-1" />
                    <span className="font-bold text-sm">{t.roleJeran}</span>
                    <span className="text-[10px] opacity-75">{t.cap100}</span>
                </button>
                <button
                    onClick={() => onParamChange({...params, role: 'SEDAN'})}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all ${
                        params.role === 'SEDAN' 
                        ? 'border-blue-600 bg-blue-50 text-blue-700' 
                        : 'border-gray-200 hover:border-blue-300 text-gray-600'
                    }`}
                >
                    <Users className="w-6 h-6 mb-1" />
                    <span className="font-bold text-sm">{t.roleSedan}</span>
                    <span className="text-[10px] opacity-75">{t.cap50}</span>
                </button>
            </div>

            {/* Print only Role display */}
            <div className="hidden print:block mb-4">
                <div className="text-sm font-bold border border-gray-300 p-2 rounded bg-gray-50">
                    {t.selectedRole}: <span className="text-blue-600">{params.role === 'JERAN' ? t.roleJeran : t.roleSedan}</span>
                    <span className="ml-2 text-xs text-gray-500">
                        ({params.role === 'JERAN' ? t.cap100 : t.cap50})
                    </span>
                </div>
            </div>

            {/* Capacity Input */}
            <div className="mb-6 space-y-4">
                 <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{t.companyCapacity}</label>
                    <div className="flex items-center">
                        <input 
                            type="number" 
                            value={params.retentionLimitEur} 
                            onChange={(e) => onParamChange({...params, retentionLimitEur: Number(e.target.value)})}
                            className="w-full text-lg border border-gray-300 rounded-l-lg px-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                         <span className="bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg px-3 py-2.5 text-gray-500 font-medium">EUR</span>
                    </div>
                 </div>
                 
                 <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 flex justify-between items-center">
                     <span className="text-sm text-blue-800">{t.availableCapacity}:</span>
                     <span className="font-bold text-blue-900">{formatCurrency(results.effectiveCapacityEur, 'EUR')}</span>
                 </div>
            </div>

            {/* Share Result */}
            <div className="mt-auto bg-gray-900 text-white p-5 rounded-xl shadow-lg relative overflow-hidden print:bg-gray-800 print:text-black">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 pointer-events-none"></div>
                
                <div className="relative z-10">
                    <p className="text-gray-400 text-xs uppercase tracking-wider mb-1 print:text-gray-300">{t.maxShare}</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black text-yellow-400 print:text-black">
                            {results.maxSharePercent > 100 ? '100' : results.maxSharePercent.toFixed(2)}%
                        </span>
                        {results.maxSharePercent > 100 && <span className="text-xs text-yellow-200">{t.excess}</span>}
                    </div>
                    <p className="text-sm text-gray-400 mt-2 border-t border-gray-700 pt-2 print:text-gray-500 print:border-gray-300">
                        {t.totalRiskContext.replace('{val}', formatCurrency(results.grandTotalEUR, 'EUR'))}
                    </p>
                </div>
            </div>

          </div>
      </div>
      
        {/* Customer Info Section (Replaces Chart) */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden break-inside-avoid">
             <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide flex items-center gap-2">
                    <Building className="w-4 h-4 text-gray-500" />
                    {t.customerInfo}
                </h4>
             </div>
             
             <div className="p-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                     {/* Insured */}
                     <div className="relative">
                         <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                             <User className="w-3 h-3" /> {t.insured}
                         </label>
                         <input 
                            type="text" 
                            value={params.customerName}
                            onChange={(e) => onParamChange({...params, customerName: e.target.value})}
                            className="w-full border-b-2 border-gray-200 bg-gray-50/50 hover:bg-gray-50 focus:bg-white px-3 py-2 text-gray-900 font-medium focus:border-blue-500 focus:outline-none transition-colors rounded-t-md"
                            placeholder="Örn. ABC Tekstil San. Tic. A.Ş."
                         />
                     </div>
                     
                     {/* Policy Holder */}
                     <div className="relative">
                         <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                             <Users className="w-3 h-3" /> {t.policyHolder}
                         </label>
                         <input 
                            type="text" 
                            value={params.policyHolderName}
                            onChange={(e) => onParamChange({...params, policyHolderName: e.target.value})}
                            className="w-full border-b-2 border-gray-200 bg-gray-50/50 hover:bg-gray-50 focus:bg-white px-3 py-2 text-gray-900 font-medium focus:border-blue-500 focus:outline-none transition-colors rounded-t-md"
                            placeholder="Örn. ABC Holding"
                         />
                     </div>
                 </div>

                 {/* Risk Address */}
                 <div className="relative">
                     <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                         <MapPin className="w-3 h-3" /> {t.riskAddress}
                     </label>
                     <input 
                        type="text" 
                        value={params.riskAddress}
                        onChange={(e) => onParamChange({...params, riskAddress: e.target.value})}
                        className="w-full border-b-2 border-gray-200 bg-gray-50/50 hover:bg-gray-50 focus:bg-white px-3 py-2 text-gray-900 font-medium focus:border-blue-500 focus:outline-none transition-colors rounded-t-md"
                        placeholder="..."
                     />
                 </div>
             </div>
        </div>

    </div>
  );
};

export default CapacityCalculator;