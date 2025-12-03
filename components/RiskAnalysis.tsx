import React, { useState } from 'react';
import { analyzeRisk } from '../services/geminiService';
import { CoverageItem, PolicyParams, CalculationResult, CurrencyRates } from '../types';
import { BrainCircuit, Loader2, FileText, AlertTriangle } from 'lucide-react';

interface RiskAnalysisProps {
  coverages: CoverageItem[];
  params: PolicyParams;
  results: CalculationResult;
  rates: CurrencyRates;
}

const RiskAnalysis: React.FC<RiskAnalysisProps> = ({ coverages, params, results, rates }) => {
  const [report, setReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateReport = async () => {
    setLoading(true);
    setError(null);
    try {
      // Create a modified prompt or pass extra data
      // For now, let's just make the existing service function aware via a modified object or just let logic reside in service
      // We'll just pass the data, and geminiService will need to be careful.
      // Actually, since I can't edit geminiService in this turn efficiently without overwriting logic,
      // I will rely on passing the result which now has correct currency labels in params.
      
      const htmlContent = await analyzeRisk(coverages, params, results, rates);
      setReport(htmlContent);
    } catch (err) {
      setError("AI analizi oluşturulamadı. Lütfen API anahtarını kontrol ediniz.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 bg-gradient-to-br from-indigo-50 to-white rounded-xl shadow-sm border border-indigo-100 overflow-hidden">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-100 rounded-lg">
                <BrainCircuit className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
                <h3 className="text-lg font-bold text-gray-900">Yapay Zeka Risk Asistanı</h3>
                <p className="text-sm text-gray-500">Mevcut verilere göre otomatik risk değerlendirmesi</p>
            </div>
          </div>
          
          <button
            onClick={handleGenerateReport}
            disabled={loading}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white transition-all ${
              loading 
                ? 'bg-indigo-300 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg'
            }`}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            {loading ? 'Analiz Ediliyor...' : 'Rapor Oluştur'}
          </button>
        </div>

        {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-lg border border-red-100 text-sm">
                <AlertTriangle className="w-4 h-4" />
                {error}
            </div>
        )}

        {report && (
          <div className="bg-white p-6 rounded-lg border border-gray-200 prose prose-sm max-w-none prose-indigo animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div dangerouslySetInnerHTML={{ __html: report }} />
          </div>
        )}
        
        {!report && !loading && !error && (
             <div className="text-center py-8 text-gray-400 text-sm italic border-2 border-dashed border-gray-200 rounded-lg">
                Verileriniz analiz edilmeye hazır. "Rapor Oluştur" butonuna basarak içgörü alabilirsiniz.
             </div>
        )}
      </div>
    </div>
  );
};

export default RiskAnalysis;