
import React from 'react';
import { Language, NewsItem } from '../types';
import { MOCK_NEWS } from '../constants';
import { translations } from '../translations';

interface NewsDetailPageProps {
  newsId: string;
  language: Language;
  onBack: () => void;
}

const NewsDetailPage: React.FC<NewsDetailPageProps> = ({ newsId, language, onBack }) => {
  const t = translations[language];
  const newsItem = MOCK_NEWS.find(n => n.id === newsId);

  if (!newsItem) return null;

  // Localized strings
  const fullTitle = t[`news_title_${newsItem.id}`] || newsItem.title;
  const fullBody = t[`news_full_${newsItem.id}`] || newsItem.description;

  return (
    <div className="bg-white dark:bg-slate-950 min-h-screen flex flex-col animate-in fade-in duration-500">
      {/* Hero Header */}
      <div className="relative h-72 w-full overflow-hidden">
        <img 
          src={newsItem.image} 
          alt={fullTitle} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
        
        {/* Top Controls */}
        <div className="absolute top-8 left-6 right-6 flex justify-between items-center z-10">
          <button 
            onClick={onBack}
            className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center transition-all active:scale-90"
          >
            <i className="fa-solid fa-arrow-left"></i>
          </button>
          <div className="bg-agri-600 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl shadow-lg">
            {t[`news_cat_${newsItem.category.toLowerCase()}`] || newsItem.category}
          </div>
        </div>

        {/* Title Overlay */}
        <div className="absolute bottom-6 left-6 right-6">
          <p className="text-agri-300 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{newsItem.date}</p>
          <h1 className="text-2xl font-black text-white tracking-tight leading-tight">{fullTitle}</h1>
        </div>
      </div>

      {/* Content Body */}
      <div className="flex-1 bg-white dark:bg-slate-950 p-6 -mt-4 rounded-t-[2.5rem] relative z-20 shadow-2xl">
        <div className="max-w-prose mx-auto">
          <div className="flex items-center gap-4 mb-8">
             <div className="w-1.5 h-10 bg-agri-600 rounded-full"></div>
             <p className="text-slate-500 dark:text-slate-400 font-bold italic text-sm leading-relaxed">
               {t[`news_desc_${newsItem.id}`] || newsItem.description}
             </p>
          </div>

          <div className="prose dark:prose-invert max-w-none">
            {fullBody.split('\n').map((paragraph, idx) => (
              <p key={idx} className="text-slate-700 dark:text-slate-300 text-base leading-relaxed mb-6 font-medium">
                {paragraph}
              </p>
            ))}
          </div>

          {/* Dummy Author Section */}
          <div className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
              <i className="fa-solid fa-user-pen"></i>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Article By</p>
              <p className="font-bold text-slate-800 dark:text-white">Agro-Von News Bureau</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="sticky bottom-0 left-0 right-0 p-6 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 flex gap-4 z-30">
        <button className="flex-1 bg-agri-600 hover:bg-agri-700 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-agri-100 dark:shadow-none transition-all active:scale-95">
          <i className="fa-solid fa-volume-high"></i>
          {t.listen}
        </button>
        <button className="w-16 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all active:scale-90 shadow-sm border border-slate-200 dark:border-slate-700">
          <i className="fa-solid fa-share-nodes text-xl"></i>
        </button>
      </div>
    </div>
  );
};

export default NewsDetailPage;
