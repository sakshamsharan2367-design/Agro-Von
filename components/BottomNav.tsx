
import React from 'react';
import { Page, Language } from '../types';
import { translations } from '../translations';

interface BottomNavProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
  language: Language;
}

const BottomNav: React.FC<BottomNavProps> = ({ activePage, onNavigate, language }) => {
  const t = translations[language];
  
  const items = [
    { id: Page.DASHBOARD, label: t.nav_home, icon: 'fa-house' },
    { id: Page.SOIL, label: t.nav_soil, icon: 'fa-vial' },
    { id: Page.AGROBOT, label: t.nav_bot, icon: 'fa-robot', special: true },
    { id: Page.MARKET, label: t.nav_market, icon: 'fa-chart-simple' },
    { id: Page.PROFILE, label: t.nav_profile, icon: 'fa-user' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 h-20 px-4 flex items-center justify-between z-40">
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onNavigate(item.id)}
          className={`flex flex-col items-center justify-center gap-1 transition-all ${
            item.special 
              ? 'relative -top-6' 
              : ''
          } ${
            activePage === item.id 
              ? 'text-agri-600 dark:text-agri-400' 
              : 'text-slate-400 dark:text-slate-500 hover:text-agri-500'
          }`}
        >
          {item.special ? (
            <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-90 ${
              activePage === item.id 
                ? 'bg-agri-600 text-white' 
                : 'bg-agri-500/10 text-agri-600'
            }`}>
              <i className={`fa-solid ${item.icon} text-2xl`}></i>
            </div>
          ) : (
            <i className={`fa-solid ${item.icon} text-lg`}></i>
          )}
          <span className={`text-[10px] font-bold ${item.special ? 'mt-0.5' : ''}`}>
            {item.label}
          </span>
          {activePage === item.id && !item.special && (
            <div className="w-1 h-1 bg-agri-600 rounded-full mt-0.5"></div>
          )}
        </button>
      ))}
    </div>
  );
};

export default BottomNav;
