
import React, { useState } from 'react';
import { Language } from '../types';
import { LANGUAGES } from '../constants';
import { translations } from '../translations';

interface LandingPageProps {
  onSelect: (lang: Language) => void;
  currentLang: Language;
}

const LandingPage: React.FC<LandingPageProps> = ({ onSelect, currentLang }) => {
  const [selected, setSelected] = useState<Language>(currentLang);
  const t = translations[selected];

  return (
    <div className="flex flex-col h-full">
      {/* Header Section */}
      <div className="bg-agri-700 p-8 pt-12 pb-16 flex flex-col items-center text-white rounded-b-3xl">
        <div className="bg-white/20 p-4 rounded-3xl mb-4 backdrop-blur-sm">
          <svg className="w-12 h-12 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17,8C15.3,8 13.9,8.7 13,9.7C12.1,8.7 10.7,8 9,8C6.2,8 4,10.2 4,13C4,17.4 11.5,21.5 11.5,21.5C11.5,21.5 19,17.4 19,13C19,10.2 16.8,8 14,8L17,8Z" />
            <path d="M2.5 11C2.5 7.5 5 4.5 8.5 4.5C10.5 4.5 12.5 5.5 13.5 7.5C14.5 5.5 16.5 4.5 18.5 4.5C22 4.5 24.5 7.5 24.5 11C24.5 15.5 18.5 20.5 13.5 24.5C8.5 20.5 2.5 15.5 2.5 11Z" opacity="0.3" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold mb-1">Agro-Von</h1>
        <p className="text-agri-100 mb-4">{t.welcome}</p>
        <div className="flex items-center gap-2 bg-agri-800/50 px-4 py-1.5 rounded-full text-xs font-medium">
          <i className="fa-solid fa-microphone"></i>
          <span>{t.voiceEnabled}</span>
        </div>
      </div>

      {/* Language Selection Card */}
      <div className="px-6 -mt-8">
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl p-6 border border-slate-100 dark:border-slate-700">
          <div className="flex justify-center mb-4">
            <div className="bg-agri-50 dark:bg-agri-900/30 p-3 rounded-full">
              <i className="fa-solid fa-globe text-agri-600 dark:text-agri-400 text-xl"></i>
            </div>
          </div>
          <h2 className="text-xl font-bold text-center mb-1 text-slate-800 dark:text-white">{t.selectLanguage}</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm text-center mb-6">{t.choosePreferred}</p>

          <div className="grid grid-cols-2 gap-3 mb-8">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                onClick={() => setSelected(lang.id as Language)}
                className={`flex items-center p-3 rounded-2xl border-2 transition-all text-left ${
                  selected === lang.id
                    ? 'border-agri-600 bg-agri-50 dark:bg-agri-900/20'
                    : 'border-slate-100 dark:border-slate-700 bg-transparent'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mr-3 font-bold text-xs text-slate-600 dark:text-slate-400">
                  {lang.flag}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-sm text-slate-800 dark:text-white leading-tight">{lang.label}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{lang.sub}</p>
                </div>
                {selected === lang.id && (
                  <i className="fa-solid fa-circle-check text-agri-600 ml-1"></i>
                )}
              </button>
            ))}
          </div>

          <button
            onClick={() => onSelect(selected)}
            className="w-full bg-agri-700 hover:bg-agri-800 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-transform active:scale-95"
          >
            {t.continue}
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
