
import React, { useState } from 'react';
import { Language, UserProfile } from '../types';
import { translations } from '../translations';

interface AuthPageProps {
  language: Language;
  onAuthSuccess: (user?: UserProfile) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ language, onAuthSuccess }) => {
  const t = translations[language];
  const [mobile, setMobile] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // For demo: if mobile is '999', simulate existing user, else new user
    if (mobile === '9999999999') {
      onAuthSuccess({
        name: 'Ramesh Singh',
        location: 'Ludhiana, Punjab',
        district: 'Ludhiana',
        state: 'Punjab',
        mobile: '9999999999',
        mainCrop: 'Wheat',
        landArea: '5 Acres'
      });
    } else {
      onAuthSuccess(); // Go to signup
    }
  };

  return (
    <div className="min-h-full flex flex-col p-6 pt-12">
      <div className="flex flex-col items-center mb-12">
        <div className="w-20 h-20 bg-agri-600 rounded-3xl flex items-center justify-center text-white text-3xl mb-4 shadow-xl shadow-agri-200 dark:shadow-none">
          <i className="fa-solid fa-seedling"></i>
        </div>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Agro-Von</h1>
        <p className="text-slate-500 dark:text-slate-400">Digital Farming Partner</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
        <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white">{t.login_signup}</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{t.mobileNumber}</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">+91</span>
              <input 
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder={t.mobile_placeholder}
                className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl py-4 pl-14 pr-4 text-slate-800 dark:text-white focus:ring-2 focus:ring-agri-500 transition-all"
              />
            </div>
          </div>
          <button 
            type="submit"
            className="w-full bg-agri-600 hover:bg-agri-700 text-white font-bold py-4 rounded-2xl transition-all active:scale-95 shadow-lg shadow-agri-100 dark:shadow-none"
          >
            {t.continue}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-700">
          <p className="text-center text-xs text-slate-400 mb-6">{t.social_login}</p>
          <div className="flex justify-center gap-4">
            <button className="w-12 h-12 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              <i className="fa-brands fa-google"></i>
            </button>
            <button className="w-12 h-12 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              <i className="fa-brands fa-facebook"></i>
            </button>
          </div>
        </div>
      </div>
      
      <p className="mt-auto text-center text-[10px] text-slate-400 px-8">
        {t.terms_privacy}
      </p>
    </div>
  );
};

export default AuthPage;
