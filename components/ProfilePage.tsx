
import React from 'react';
import { Language, UserProfile } from '../types';
import { translations } from '../translations';

interface ProfilePageProps {
  language: Language;
  user: UserProfile | null;
  onLogout: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ language, user, onLogout }) => {
  const t = translations[language];

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">{t.myProfile}</h1>
        <button className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 transition-transform active:scale-90">
          <i className="fa-solid fa-gear text-lg"></i>
        </button>
      </div>

      {/* Avatar Section */}
      <div className="flex flex-col items-center mb-4">
        <div className="w-28 h-28 rounded-[2.5rem] bg-gradient-to-br from-agri-400 to-agri-700 flex items-center justify-center text-white border-[6px] border-white dark:border-slate-800 shadow-2xl mb-4 text-4xl font-black rotate-3">
          {user?.name?.substring(0, 2).toUpperCase() || 'F'}
        </div>
        <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">{user?.name || 'Agro-Von Farmer'}</h2>
        <p className="text-agri-600 dark:text-agri-400 text-sm font-bold uppercase tracking-widest mt-1">
          {user?.district || 'Region'}, {user?.state || 'India'}
        </p>
      </div>

      {/* Info Sections */}
      <div className="space-y-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 transition-all hover:shadow-md">
           <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
             <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
             {t.personalInfo}
           </h3>
           <div className="space-y-6">
             <div className="flex items-center gap-5">
               <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 text-xl shadow-inner">
                 <i className="fa-solid fa-phone"></i>
               </div>
               <div>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{t.mobileNumber}</p>
                 <p className="font-extrabold text-slate-800 dark:text-white text-xl">
                   {user?.mobile || '+91 8447454655'}
                 </p>
               </div>
             </div>
             <div className="flex items-center gap-5">
               <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 text-xl shadow-inner">
                 <i className="fa-solid fa-location-dot"></i>
               </div>
               <div>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{t.location}</p>
                 <p className="font-extrabold text-slate-800 dark:text-white">
                   {user?.district}, {user?.state}
                 </p>
               </div>
             </div>
           </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 transition-all hover:shadow-md">
           <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
             <span className="w-2 h-2 bg-agri-500 rounded-full"></span>
             {t.farmDetails}
           </h3>
           <div className="space-y-6">
             <div className="flex items-center gap-5">
               <div className="w-12 h-12 rounded-2xl bg-agri-50 dark:bg-agri-900/30 flex items-center justify-center text-agri-600 text-xl shadow-inner">
                 <i className="fa-solid fa-wheat-awn"></i>
               </div>
               <div>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{t.mainCrop}</p>
                 <p className="font-extrabold text-slate-800 dark:text-white text-xl">{user?.mainCrop || 'Wheat'}</p>
               </div>
             </div>
             <div className="flex items-center gap-5">
               <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 text-xl shadow-inner">
                 <i className="fa-solid fa-ruler-combined"></i>
               </div>
               <div>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{t.farmSize}</p>
                 <p className="font-extrabold text-slate-800 dark:text-white text-xl">{user?.landArea || '5 Acres'}</p>
               </div>
             </div>
           </div>
        </div>
      </div>

      <button 
        onClick={onLogout}
        className="w-full bg-red-50 dark:bg-red-900/10 text-red-600 font-black py-5 rounded-[2rem] border-2 border-dashed border-red-200 dark:border-red-900/30 flex items-center justify-center gap-3 transition-all hover:bg-red-100 dark:hover:bg-red-900/20 active:scale-95 mt-4"
      >
        <i className="fa-solid fa-right-from-bracket"></i>
        {t.logout}
      </button>
    </div>
  );
};

export default ProfilePage;
