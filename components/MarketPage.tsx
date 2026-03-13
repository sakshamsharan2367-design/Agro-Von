
import React, { useState, useMemo } from 'react';
import { Language } from '../types';
import { translations } from '../translations';
import { MOCK_PRICES } from '../constants';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

const CHART_DATA = [
  { name: 'Mon', price: 2380 },
  { name: 'Tue', price: 2400 },
  { name: 'Wed', price: 2390 },
  { name: 'Thu', price: 2420 },
  { name: 'Fri', price: 2450 },
  { name: 'Sat', price: 2440 },
  { name: 'Sun', price: 2450 },
];

interface MarketPageProps {
  language: Language;
}

const MarketPage: React.FC<MarketPageProps> = ({ language }) => {
  const t = translations[language];
  const [selectedCrop, setSelectedCrop] = useState('All Crops');
  const [searchQuery, setSearchQuery] = useState('');

  const getCropTranslation = (crop: string) => {
    if (crop === 'All Crops') return t.allCrops;
    const key = `crop_${crop.toLowerCase().replace(' ', '')}`;
    return t[key] || crop;
  };

  const crops = useMemo(() => {
    return ['All Crops', ...Array.from(new Set(MOCK_PRICES.map(p => p.crop)))];
  }, []);

  const filteredPrices = useMemo(() => {
    return MOCK_PRICES.filter(p => {
      const matchesCrop = selectedCrop === 'All Crops' || p.crop === selectedCrop;
      const q = searchQuery.toLowerCase();
      const matchesSearch = p.mandi.toLowerCase().includes(q) || 
                            p.state.toLowerCase().includes(q) ||
                            p.crop.toLowerCase().includes(q) ||
                            p.location.toLowerCase().includes(q);
      return matchesCrop && matchesSearch;
    });
  }, [selectedCrop, searchQuery]);

  return (
    <div className="p-4 space-y-6 bg-slate-50 dark:bg-slate-950 min-h-full pb-32">
      <div className="pt-4 px-1">
        <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter mb-2 italic">{t.mandiExplorer}</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Bihar, UP, Delhi & Across India</p>
      </div>

      {/* Search and Filter */}
      <div className="space-y-4">
        <div className="relative">
          <input 
            type="text" 
            placeholder={t.searchMandi}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 py-5 pl-14 pr-4 rounded-3xl text-sm font-medium border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:text-white focus:ring-2 focus:ring-agri-500 transition-all"
          />
          <i className="fa-solid fa-magnifying-glass absolute left-5 top-1/2 -translate-y-1/2 text-agri-600"></i>
        </div>
        
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 px-1">
          {crops.map((crop) => (
            <button
              key={crop}
              onClick={() => setSelectedCrop(crop)}
              className={`px-6 py-3 rounded-2xl text-[11px] font-black whitespace-nowrap transition-all uppercase tracking-[0.1em] border-2 ${
                selectedCrop === crop 
                  ? 'bg-agri-700 border-agri-700 text-white shadow-lg' 
                  : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-100 dark:border-slate-800'
              }`}
            >
              {getCropTranslation(crop)}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-4">
         <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-sm border border-slate-50 dark:border-slate-800">
            <div className="flex items-center gap-2 text-agri-600 text-[9px] font-black mb-2 uppercase tracking-widest">
              <i className="fa-solid fa-arrow-up-long"></i>
              <span>{t.marketHigh}</span>
            </div>
            <p className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">
              ₹{filteredPrices.length > 0 ? Math.max(...filteredPrices.map(p => p.price)).toLocaleString() : '0'}
            </p>
         </div>
         <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-sm border border-slate-50 dark:border-slate-800">
            <div className="flex items-center gap-2 text-red-500 text-[9px] font-black mb-2 uppercase tracking-widest">
              <i className="fa-solid fa-arrow-down-long"></i>
              <span>{t.marketLow}</span>
            </div>
            <p className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">
              ₹{filteredPrices.length > 0 ? Math.min(...filteredPrices.map(p => p.price)).toLocaleString() : '0'}
            </p>
         </div>
      </div>

      {/* Mandi List */}
      <div className="space-y-5">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{filteredPrices.length} {t.activeListings}</h2>
          <div className="flex items-center gap-2 text-[10px] text-agri-600 font-black">
             <i className="fa-solid fa-clock-rotate-left"></i>
             <span>{t.updatedLive}</span>
          </div>
        </div>
        
        {filteredPrices.length === 0 ? (
          <div className="py-24 text-center">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
              <i className="fa-solid fa-location-dot text-3xl"></i>
            </div>
            <p className="text-slate-600 dark:text-slate-300 font-black text-lg">No Mandis found in "{searchQuery}"</p>
            <p className="text-xs text-slate-400 mt-2 px-10">Try searching for states like Bihar, Uttar Pradesh, or Delhi.</p>
          </div>
        ) : (
          filteredPrices.map((item, i) => (
            <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-[3rem] shadow-sm border border-slate-50 dark:border-slate-800 transition-all hover:border-agri-400 group overflow-hidden relative">
               <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className="flex gap-5">
                    <div className="w-14 h-14 rounded-3xl bg-agri-50 dark:bg-agri-950/40 flex items-center justify-center text-agri-600 transition-all group-hover:bg-agri-600 group-hover:text-white group-hover:rotate-6">
                      <i className={`fa-solid ${
                        item.crop === 'Wheat' ? 'fa-wheat-awn' : 
                        item.crop === 'Rice' ? 'fa-bowl-rice' : 
                        item.crop === 'Potato' ? 'fa-circle' :
                        item.crop === 'Maize' ? 'fa-corn' :
                        'fa-seedling'
                      } text-2xl`}></i>
                    </div>
                    <div>
                      <h3 className="font-black text-xl text-slate-800 dark:text-white leading-tight tracking-tight">{item.mandi}</h3>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="px-3 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 text-[9px] font-black uppercase rounded-lg">
                          {item.state}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{item.location}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">₹{item.price.toLocaleString()}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">/ {t.perQuintal}</p>
                  </div>
               </div>
               
               {/* Tiny Sparkline */}
               <div className="h-10 mb-5 px-1 opacity-60">
                 <ResponsiveContainer width="100%" height="100%">
                   <LineChart data={CHART_DATA}>
                     <Line type="monotone" dataKey="price" stroke={item.change >= 0 ? "#16a34a" : "#dc2626"} strokeWidth={4} dot={false} />
                   </LineChart>
                 </ResponsiveContainer>
               </div>

               <div className="flex justify-between items-center pt-5 border-t border-slate-50 dark:border-slate-800 relative z-10">
                 <div className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${
                   item.change > 0 ? 'bg-green-50 dark:bg-green-900/20 text-green-600' : 'bg-red-50 dark:bg-red-900/20 text-red-600'
                 }`}>
                   <div className={`w-2 h-2 rounded-full animate-pulse ${item.change > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                   {Math.abs(item.change)}% {t.trend}
                 </div>
                 <div className="flex items-center gap-3">
                   <button className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-agri-600 transition-colors">
                     <i className="fa-solid fa-share-nodes"></i>
                   </button>
                   <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-2xl">
                     {getCropTranslation(item.crop)}
                   </div>
                 </div>
               </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MarketPage;
