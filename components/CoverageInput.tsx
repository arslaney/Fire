
import React from 'react';
import { CoverageItem, CurrencyType } from '../types';
import { Trash2, Plus, ChevronDown } from 'lucide-react';

interface CoverageInputProps {
  items: CoverageItem[];
  currency: CurrencyType;
  onChange: (items: CoverageItem[]) => void;
  onCurrencyChange: (currency: CurrencyType) => void;
  t: any;
}

const formatNumber = (num: number) => {
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);
};

const CoverageInput: React.FC<CoverageInputProps> = ({ items, currency, onChange, onCurrencyChange, t }) => {

  const handleValueChange = (id: string, newValue: string) => {
    const numValue = parseFloat(newValue.replace(/,/g, ''));
    if (isNaN(numValue)) return;
    
    const newItems = items.map(item => 
      item.id === id ? { ...item, value: numValue } : item
    );
    onChange(newItems);
  };

  const handleNameChange = (id: string, newName: string) => {
    const newItems = items.map(item => 
      item.id === id ? { ...item, name: newName } : item
    );
    onChange(newItems);
  };

  const addItem = () => {
    const newItem: CoverageItem = {
      id: Date.now().toString(),
      name: 'Yeni Kalem',
      value: 0,
      category: 'PD'
    };
    onChange([...items, newItem]);
  };

  const removeItem = (id: string) => {
    onChange(items.filter(i => i.id !== id));
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="bg-yellow-400 px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
             <h2 className="font-bold text-gray-900 uppercase tracking-wide">{t.coverageTitle}</h2>
             <div className="relative group print:hidden">
                 <button className="flex items-center gap-1 bg-white/20 hover:bg-white/40 text-gray-900 px-2 py-1 rounded text-xs font-bold transition-colors">
                     {currency} <ChevronDown size={14} />
                 </button>
                 <div className="absolute top-full left-0 mt-1 w-24 bg-white rounded-lg shadow-lg border border-gray-100 hidden group-hover:block z-20">
                     {(['USD', 'EUR', 'TL'] as CurrencyType[]).map((curr) => (
                         <button 
                            key={curr}
                            onClick={() => onCurrencyChange(curr)}
                            className={`w-full text-left px-3 py-2 text-sm hover:bg-yellow-50 first:rounded-t-lg last:rounded-b-lg ${currency === curr ? 'font-bold text-yellow-600' : 'text-gray-700'}`}
                         >
                             {curr}
                         </button>
                     ))}
                 </div>
             </div>
             {/* Print only currency display */}
             <div className="hidden print:block font-bold text-sm bg-white/20 px-2 py-0.5 rounded text-gray-900">
                {currency}
             </div>
        </div>
       
        <button 
            onClick={addItem}
            className="flex items-center gap-1 bg-white/20 hover:bg-white/40 text-gray-900 px-3 py-1 rounded text-sm transition-colors font-medium print:hidden"
        >
            <Plus size={16} /> {t.add}
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 font-medium border-b">
            <tr>
              <th className="px-6 py-3 w-1/2">{t.nameHeader}</th>
              <th className="px-6 py-3 text-right">{t.valueHeader} ({currency})</th>
              <th className="px-6 py-3 w-12 print:hidden"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors group print:break-inside-avoid">
                <td className="px-6 py-2">
                  <input 
                    type="text" 
                    value={item.name}
                    onChange={(e) => handleNameChange(item.id, e.target.value)}
                    className="w-full bg-transparent border-none focus:ring-0 text-gray-800 font-medium p-0 print:border-none"
                  />
                  <div className="text-xs text-gray-400 mt-0.5">{item.category}</div>
                </td>
                <td className="px-6 py-2 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <input 
                        type="number" 
                        value={item.value}
                        onChange={(e) => handleValueChange(item.id, e.target.value)}
                        className="w-40 text-right bg-transparent border-b border-transparent focus:border-blue-500 focus:ring-0 font-mono text-gray-700 print:border-none print:w-auto"
                    />
                    <span className="text-gray-400 text-xs w-6 text-left">{currency}</span>
                  </div>
                </td>
                <td className="px-6 py-2 text-right print:hidden">
                    <button 
                        onClick={() => removeItem(item.id)}
                        className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                        <Trash2 size={16} />
                    </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-gray-50 font-bold text-gray-800">
            <tr>
              <td className="px-6 py-3">{t.subTotal}</td>
              <td className="px-6 py-3 text-right">
                {formatNumber(items.reduce((sum, i) => sum + i.value, 0))} <span className="text-xs font-normal text-gray-500">{currency}</span>
              </td>
              <td className="print:hidden"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

export default CoverageInput;
