
import React from 'react';
import { Notification, Language } from '../types';
import { translations } from '../translations';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onClear: () => void;
  language: Language;
}

const NotificationModal: React.FC<NotificationModalProps> = ({ isOpen, onClose, notifications, onClear, language }) => {
  if (!isOpen) return null;
  const t = translations[language];

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center px-4 py-6 pointer-events-none">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm pointer-events-auto" onClick={onClose}></div>
      
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl pointer-events-auto animate-in slide-in-from-bottom duration-300 overflow-hidden flex flex-col max-h-[80vh]">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-agri-50 dark:bg-slate-800/50">
          <div>
            <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{t.notif_header}</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{t.notif_sub}</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center text-slate-400 dark:text-slate-300 shadow-sm transition-transform active:scale-90">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300 dark:text-slate-600 mb-4">
                <i className="fa-solid fa-bell-slash text-3xl"></i>
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium">{t.notif_empty}</p>
              <p className="text-xs text-slate-400">{t.notif_empty_sub}</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div 
                key={notif.id} 
                className={`p-5 rounded-3xl border transition-all ${
                  notif.read ? 'bg-white dark:bg-slate-800/50 border-slate-100 dark:border-slate-800' : 'bg-agri-50 dark:bg-agri-900/10 border-agri-100 dark:border-agri-900/30'
                }`}
              >
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    notif.type === 'alert' ? 'bg-red-50 dark:bg-red-900/20 text-red-500' :
                    notif.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-500' :
                    'bg-blue-50 dark:bg-blue-900/20 text-blue-500'
                  }`}>
                    <i className={`fa-solid ${
                      notif.type === 'alert' ? 'fa-triangle-exclamation' :
                      notif.type === 'success' ? 'fa-circle-check' :
                      'fa-circle-info'
                    } text-xl`}></i>
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-bold text-slate-800 dark:text-white leading-tight">
                        {t[`notif_title_${notif.id}`] || notif.title}
                      </h3>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">{notif.time}</span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      {t[`notif_msg_${notif.id}`] || notif.message}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {notifications.length > 0 && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
            <button 
              onClick={onClear}
              className="w-full py-4 text-xs font-black text-slate-400 hover:text-red-500 transition-colors uppercase tracking-[0.2em]"
            >
              {t.notif_clear}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationModal;
