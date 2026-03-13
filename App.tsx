
import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import SignupPage from './components/SignupPage';
import Dashboard from './components/Dashboard';
import MarketPage from './components/MarketPage';
import ProfilePage from './components/ProfilePage';
import SoilHealthPage from './components/SoilHealthPage';
import AgroBot from './components/AgroBot';
import BottomNav from './components/BottomNav';
import NotificationModal from './components/NotificationModal';
import NewsDetailPage from './components/NewsDetailPage';
import { Page, Language, UserProfile, Notification } from './types';
import { MOCK_NOTIFICATIONS } from './constants';
import { translations } from './translations';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.LANDING);
  const [language, setLanguage] = useState<Language>('en');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [agroBotVoiceMode, setAgroBotVoiceMode] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  
  // Notification State
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  
  // Generic Popup State
  const [popup, setPopup] = useState<{title: string, message: string, type: 'info' | 'alert'} | null>(null);

  const t = translations[language];

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Simulate a welcome popup when user logs in
  useEffect(() => {
    if (user && currentPage === Page.DASHBOARD) {
      const timer = setTimeout(() => {
        const welcomeTitle = t.popup_welcome_title.replace('Farmer', user.name.split(' ')[0]);
        setPopup({
          title: welcomeTitle,
          message: t.popup_welcome_msg,
          type: 'info'
        });
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [user, currentPage, language]);

  const handleLanguageSelect = (lang: Language) => {
    setLanguage(lang);
    if (currentPage === Page.LANDING) {
      setCurrentPage(Page.AUTH);
    }
  };

  const handleAuthSuccess = (existingUser?: UserProfile) => {
    if (existingUser) {
      setUser(existingUser);
      setCurrentPage(Page.DASHBOARD);
    } else {
      setCurrentPage(Page.SIGNUP);
    }
  };

  const handleSignupComplete = (profile: UserProfile) => {
    setUser(profile);
    setCurrentPage(Page.DASHBOARD);
  };

  const handleDashboardAction = (p: Page, voice: boolean = false) => {
    setAgroBotVoiceMode(voice);
    setCurrentPage(p);
  };

  const handleReadNews = (newsId: string) => {
    setSelectedNewsId(newsId);
    setCurrentPage(Page.NEWS_DETAIL);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage(Page.LANDING);
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setIsNotificationOpen(true);
  };

  const renderPage = () => {
    switch (currentPage) {
      case Page.LANDING:
        return <LandingPage onSelect={handleLanguageSelect} currentLang={language} />;
      case Page.AUTH:
        return <AuthPage language={language} onAuthSuccess={handleAuthSuccess} />;
      case Page.SIGNUP:
        return <SignupPage language={language} onComplete={handleSignupComplete} />;
      case Page.DASHBOARD:
        return <Dashboard 
          language={language} 
          setLanguage={handleLanguageSelect}
          darkMode={darkMode} 
          setDarkMode={setDarkMode} 
          onNavigate={(p, v) => handleDashboardAction(p, v)} 
          user={user}
          onOpenNotifications={markAllAsRead}
          notificationCount={notifications.filter(n => !n.read).length}
          onReadNews={handleReadNews}
        />;
      case Page.SOIL:
        return <SoilHealthPage language={language} />;
      case Page.MARKET:
        return <MarketPage language={language} />;
      case Page.PROFILE:
        return <ProfilePage language={language} user={user} onLogout={handleLogout} />;
      case Page.AGROBOT:
        return <AgroBot language={language} onClose={() => setCurrentPage(Page.DASHBOARD)} startListening={agroBotVoiceMode} />;
      case Page.NEWS_DETAIL:
        return <NewsDetailPage 
          newsId={selectedNewsId!} 
          language={language} 
          onBack={() => setCurrentPage(Page.DASHBOARD)} 
        />;
      default:
        return <Dashboard 
          language={language} 
          setLanguage={handleLanguageSelect}
          darkMode={darkMode} 
          setDarkMode={setDarkMode} 
          onNavigate={(p, v) => handleDashboardAction(p, v)} 
          user={user} 
          onOpenNotifications={markAllAsRead} 
          notificationCount={notifications.filter(n => !n.read).length} 
          onReadNews={handleReadNews}
        />;
    }
  };

  const showNav = ![Page.LANDING, Page.AUTH, Page.SIGNUP, Page.NEWS_DETAIL].includes(currentPage);

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto bg-white dark:bg-slate-900 shadow-xl overflow-hidden relative">
      <main className="flex-1 overflow-y-auto pb-20 no-scrollbar">
        {renderPage()}
      </main>
      
      {showNav && (
        <BottomNav activePage={currentPage} onNavigate={setCurrentPage} language={language} />
      )}

      {/* Notification Modal */}
      <NotificationModal 
        isOpen={isNotificationOpen} 
        onClose={() => setIsNotificationOpen(false)} 
        notifications={notifications}
        onClear={clearNotifications}
        language={language}
      />

      {/* Generic Popup/Alert */}
      {popup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 w-full max-w-xs shadow-2xl relative overflow-hidden text-center animate-in zoom-in duration-300">
            <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 text-2xl shadow-lg rotate-3 ${popup.type === 'alert' ? 'bg-red-100 text-red-600' : 'bg-agri-100 text-agri-600'}`}>
              <i className={`fa-solid ${popup.type === 'alert' ? 'fa-triangle-exclamation' : 'fa-bell'}`}></i>
            </div>
            <h3 className="text-xl font-black text-slate-800 dark:text-white mb-3 tracking-tight leading-tight">{popup.title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-8">{popup.message}</p>
            <button 
              onClick={() => setPopup(null)}
              className="w-full py-4 bg-agri-600 text-white font-black rounded-2xl shadow-xl shadow-agri-100 dark:shadow-none transition-all active:scale-95"
            >
              {t.got_it}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
