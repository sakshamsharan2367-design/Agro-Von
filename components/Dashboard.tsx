
import React, { useState } from 'react';
import { Language, Page, UserProfile } from '../types';
import { translations } from '../translations';
import { MOCK_PRICES, MOCK_TASKS, MOCK_NEWS, MOCK_FORECAST, MOCK_SCHEMES, LANGUAGES } from '../constants';

interface DashboardProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onNavigate: (page: Page, voice?: boolean) => void;
  user: UserProfile | null;
  onOpenNotifications: () => void;
  notificationCount: number;
  onReadNews: (newsId: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  language, 
  setLanguage,
  darkMode, 
  setDarkMode, 
  onNavigate, 
  user,
  onOpenNotifications,
  notificationCount,
  onReadNews
}) => {
  const t = translations[language];
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  // Helper to translate crop names dynamically
  const getCropTranslation = (crop: string) => {
    const key = `crop_${crop.toLowerCase().replace(' ', '')}`;
    return t[key] || crop;
  };

  const handleOpenScheme = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-8 pb-10 relative">
      {/* Top Header */}
      <div className="bg-agri-700 p-6 pt-12 rounded-b-[3rem] shadow-2xl relative overflow-hidden">
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
        <div className="relative z-10 flex justify-between items-start mb-8">
          <div className="text-white">
            <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
              {t.hello}, {user?.name || t.farmerName} 👋
            </h1>
            <div className="flex items-center gap-1.5 text-agri-100 text-sm mt-1.5 font-medium opacity-90">
              <i className="fa-solid fa-location-dot text-xs"></i>
              <span>{user?.district || 'Delhi NCR'}, {user?.state || 'Delhi'}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setIsLangMenuOpen(true)}
              className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl text-white flex items-center justify-center hover:bg-white/20 transition-all active:scale-90"
              title="Switch Language"
            >
              <i className="fa-solid fa-globe text-lg"></i>
            </button>
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl text-white flex items-center justify-center hover:bg-white/20 transition-all active:scale-90"
            >
              <i className={`fa-solid ${darkMode ? 'fa-sun' : 'fa-moon'} text-lg`}></i>
            </button>
            <div className="relative">
              <button 
                onClick={onOpenNotifications}
                className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl text-white flex items-center justify-center transition-all active:scale-90"
              >
                <i className="fa-solid fa-bell text-lg"></i>
              </button>
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 border-2 border-agri-700 rounded-full text-[9px] flex items-center justify-center font-black animate-bounce">
                  {notificationCount}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Search Bar / AgroBot Trigger */}
        <div className="relative group px-1">
          <div className="absolute inset-0 bg-white/20 blur-xl opacity-0 group-hover:opacity-50 transition-opacity"></div>
          <div 
            onClick={() => onNavigate(Page.AGROBOT, false)}
            className="w-full bg-white dark:bg-slate-800 py-5 pl-14 pr-14 rounded-[1.5rem] text-slate-400 dark:text-slate-500 shadow-2xl cursor-pointer flex items-center justify-between transition-all active:scale-[0.98] font-medium"
          >
            <span>{t.askBot}</span>
            <i className="fa-solid fa-magnifying-glass absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 text-lg"></i>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); onNavigate(Page.AGROBOT, true); }}
            className="absolute right-5 top-1/2 -translate-y-1/2 bg-agri-50 dark:bg-slate-700 text-agri-600 dark:text-agri-400 w-11 h-11 rounded-xl flex items-center justify-center shadow-sm transition-all hover:scale-105 active:scale-95"
          >
            <i className="fa-solid fa-microphone text-xl"></i>
          </button>
        </div>
      </div>

      {/* Language Selection Modal */}
      {isLangMenuOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsLangMenuOpen(false)}>
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6 px-2">
              <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{t.selectLanguage}</h3>
              <button onClick={() => setIsLangMenuOpen(false)} className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => { setLanguage(lang.id as Language); setIsLangMenuOpen(false); }}
                  className={`flex flex-col p-4 rounded-3xl border-2 transition-all ${
                    language === lang.id
                      ? 'border-agri-600 bg-agri-50 dark:bg-agri-950/30'
                      : 'border-slate-50 dark:border-slate-800 bg-transparent'
                  }`}
                >
                  <span className="text-sm font-black text-slate-800 dark:text-white mb-1">{lang.label}</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{lang.sub}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-4 gap-4 px-6">
        {[
          { id: Page.SOIL, label: t.soilMoisture, val: '68%', icon: 'fa-droplet', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { id: Page.SOIL, label: t.nitrogen, val: t.low, icon: 'fa-vial', color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { id: Page.SOIL, label: t.temperature, val: '28°C', icon: 'fa-temperature-half', color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
          { id: Page.SOIL, label: t.nextIrrigation, val: `2 ${t.days}`, icon: 'fa-clock', color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
        ].map((m, i) => (
          <button key={i} onClick={() => onNavigate(m.id)} className="bg-white dark:bg-slate-800 p-4 rounded-3xl flex flex-col items-center text-center shadow-sm border border-slate-50 dark:border-slate-800 transition-all hover:border-agri-200 active:scale-95">
            <div className={`w-12 h-12 ${m.bg} ${m.color} rounded-2xl flex items-center justify-center mb-3 shadow-inner`}>
              <i className={`fa-solid ${m.icon} text-xl`}></i>
            </div>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-tighter mb-1 leading-tight">{m.label}</p>
            <p className={`text-sm font-black ${m.color}`}>{m.val}</p>
          </button>
        ))}
      </div>

      {/* Weather Card */}
      <div className="px-6 space-y-4">
        <div className="bg-gradient-to-br from-blue-500 via-indigo-600 to-indigo-700 p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden transition-all hover:shadow-indigo-500/20">
          <div className="absolute -top-10 -right-10 opacity-10">
             <i className="fa-solid fa-cloud-sun text-[12rem]"></i>
          </div>
          <div className="flex justify-between items-start mb-8 relative z-10">
            <div>
              <p className="text-6xl font-black tracking-tighter">28<span className="text-3xl font-light">°C</span></p>
              <p className="text-xl font-bold opacity-90 mt-2">Sunny & Clear</p>
            </div>
            <div className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-[1.5rem] flex items-center justify-center text-5xl shadow-2xl border border-white/20">
              <i className="fa-solid fa-sun animate-spin-slow"></i>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 bg-black/20 backdrop-blur-xl rounded-3xl p-5 border border-white/10 relative z-10">
             <div className="flex flex-col items-center gap-1 border-r border-white/10">
               <i className="fa-solid fa-droplet text-blue-200 text-sm"></i>
               <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">Humidity</p>
               <p className="text-sm font-black">65%</p>
             </div>
             <div className="flex flex-col items-center gap-1 border-r border-white/10">
               <i className="fa-solid fa-wind text-blue-200 text-sm"></i>
               <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">Wind</p>
               <p className="text-sm font-black">12 km/h</p>
             </div>
             <div className="flex flex-col items-center gap-1">
               <i className="fa-solid fa-umbrella text-blue-200 text-sm"></i>
               <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">Rain</p>
               <p className="text-sm font-black">0%</p>
             </div>
          </div>
        </div>
      </div>

      {/* 7-Day Forecast */}
      <div className="px-6">
        <h2 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-3 tracking-tight mb-5">
          <div className="w-2 h-8 bg-blue-500 rounded-full"></div>
          {t.weatherForecast}
        </h2>
        <div className="flex gap-4 overflow-x-auto no-scrollbar -mx-6 px-6 pb-2">
          {MOCK_FORECAST.map((f, i) => (
            <div key={i} className="flex-shrink-0 w-28 bg-white dark:bg-slate-800 p-5 rounded-[2.5rem] shadow-sm border border-slate-50 dark:border-slate-800 flex flex-col items-center text-center transition-all hover:border-blue-200 dark:hover:border-blue-900 group">
              <p className="text-[11px] font-black uppercase text-slate-400 dark:text-slate-500 mb-3 tracking-widest">{f.day}</p>
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
                <i className={`fa-solid ${f.icon} text-xl`}></i>
              </div>
              <p className="text-lg font-black text-slate-800 dark:text-white tracking-tighter">{f.temp}°</p>
              <p className="text-[10px] font-bold text-slate-400 mt-1">{f.low}°</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mandi Prices */}
      <div className="px-6">
        <div className="flex justify-between items-end mb-5">
          <h2 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-3 tracking-tight">
            <div className="w-2 h-8 bg-agri-600 rounded-full"></div>
            {t.mandiPrices}
          </h2>
          <button onClick={() => onNavigate(Page.MARKET)} className="text-agri-600 text-sm font-black uppercase tracking-widest flex items-center gap-2 hover:translate-x-1 transition-transform">
            {t.explore} <i className="fa-solid fa-arrow-right text-[10px]"></i>
          </button>
        </div>
        <div className="space-y-4">
          {MOCK_PRICES.slice(0, 3).map((item, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 p-5 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 flex justify-between items-center transition-all hover:border-agri-300">
              <div className="flex items-center gap-4">
                <div className="bg-agri-50 dark:bg-agri-900/30 w-14 h-14 rounded-2xl text-agri-600 flex items-center justify-center">
                  <i className={`fa-solid ${
                    item.crop === 'Wheat' ? 'fa-wheat-awn' : 
                    item.crop === 'Rice' ? 'fa-bowl-rice' : 
                    'fa-seedling'
                  } text-2xl`}></i>
                </div>
                <div>
                  <p className="font-black text-lg text-slate-800 dark:text-white tracking-tight">{getCropTranslation(item.crop)}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{item.mandi}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-black text-slate-800 dark:text-white tracking-tighter">₹{item.price.toLocaleString()}</p>
                <div className={`text-[10px] font-black flex items-center justify-end gap-1.5 uppercase ${item.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                  <i className={`fa-solid fa-caret-${item.change > 0 ? 'up' : 'down'}`}></i>
                  {Math.abs(item.change)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Government Schemes */}
      <div className="px-6">
        <h2 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-3 tracking-tight mb-5">
          <div className="w-2 h-8 bg-amber-500 rounded-full"></div>
          {t.schemes}
        </h2>
        <div className="flex gap-4 overflow-x-auto no-scrollbar -mx-6 px-6 pb-2">
          {MOCK_SCHEMES.map((scheme) => (
            <div 
              key={scheme.id} 
              onClick={() => handleOpenScheme(scheme.url)}
              className="flex-shrink-0 w-64 bg-white dark:bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-50 dark:border-slate-800 transition-all hover:border-amber-400 cursor-pointer group"
            >
              <div className={`w-14 h-14 ${scheme.color} text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:rotate-6 transition-transform`}>
                <i className={`fa-solid ${scheme.icon} text-2xl`}></i>
              </div>
              <h3 className="font-black text-lg text-slate-800 dark:text-white tracking-tight leading-tight mb-2">
                {scheme.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                {scheme.description}
              </p>
              <div className="mt-6 flex items-center gap-2 text-amber-600 font-black text-[10px] uppercase tracking-widest">
                {t.explore} <i className="fa-solid fa-arrow-up-right-from-square text-[8px]"></i>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Agri News */}
      <div className="px-6 pb-20">
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-3 tracking-tight">
            <div className="w-2 h-8 bg-blue-600 rounded-full"></div>
            {t.news}
          </h2>
          <button className="text-blue-600 text-xs font-black uppercase tracking-widest">{t.moreNews}</button>
        </div>
        <div className="grid grid-cols-1 gap-6">
          {MOCK_NEWS.map((item, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 rounded-[2.5rem] overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800 group hover:shadow-xl transition-all">
              <div className="relative h-48 overflow-hidden">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute top-4 left-4">
                  <span className="bg-agri-600 text-white text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-xl shadow-lg">
                    {t[`news_cat_${item.category.toLowerCase()}`] || item.category}
                  </span>
                </div>
              </div>
              <div className="p-7">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-3">{item.date}</p>
                <h3 className="font-black text-slate-800 dark:text-white text-lg leading-tight group-hover:text-agri-600 transition-colors mb-3 tracking-tight">
                  {t[`news_title_${item.id}`] || item.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2 leading-relaxed">
                  {t[`news_desc_${item.id}`] || item.description}
                </p>
                <button 
                  onClick={() => onReadNews(item.id)}
                  className="mt-6 flex items-center gap-2 text-blue-600 font-black text-xs uppercase tracking-widest cursor-pointer group-hover:gap-3 transition-all"
                >
                  {t.readFullStory} <i className="fa-solid fa-arrow-right"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
