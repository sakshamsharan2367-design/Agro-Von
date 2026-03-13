
import React, { useState } from 'react';
import { Language, UserProfile } from '../types';
import { translations } from '../translations';
import { GoogleGenAI } from "@google/genai";

interface SignupPageProps {
  language: Language;
  onComplete: (profile: UserProfile) => void;
}

const SignupPage: React.FC<SignupPageProps> = ({ language, onComplete }) => {
  const t = translations[language];
  const [loading, setLoading] = useState(false);
  
  // List of available crop keys for the dropdown
  const cropKeys = [
    'wheat', 'rice', 'maize', 'potato', 'cotton', 'mustard', 
    'soybean', 'onion', 'chilli', 'cumin', 'turmeric', 
    'sugarcane', 'tomato', 'chickpea', 'litchi'
  ];

  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    district: '',
    state: '',
    location: '',
    mobile: '',
    mainCrop: 'wheat',
    landArea: ''
  });

  const extractJson = (text: string) => {
    try {
      // Strips markdown backticks if present
      const cleaned = text.replace(/```json|```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.error("JSON extraction failed", e);
      return null;
    }
  };

  const detectLocation = () => {
    setLoading(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
          const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Identify the District and State for these coordinates in India: ${latitude}, ${longitude}. Return ONLY a JSON object: {"district": "...", "state": "..."}`
          });
          
          const data = extractJson(response.text || "");
          
          if (data) {
            setProfile(prev => ({
              ...prev,
              district: data.district,
              state: data.state,
              location: `${data.district}, ${data.state}`
            }));
          } else {
             alert("Could not interpret location data.");
          }
        } catch (err) {
          console.error("Location detection failed", err);
          alert("Could not detect location. Please enter manually.");
        } finally {
          setLoading(false);
        }
      }, () => {
        setLoading(false);
        alert("Location permission denied.");
      });
    } else {
      setLoading(false);
      alert("Geolocation not supported.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(profile);
  };

  return (
    <div className="p-6 pt-10 min-h-full bg-slate-50 dark:bg-slate-950 flex flex-col">
      <div className="mb-8">
        <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter italic uppercase">{t.create_profile}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-tight">{t.custom_exp}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 flex-1">
        <div>
          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">{t.farmerNameTitle}</label>
          <input 
            type="text"
            required
            value={profile.name}
            onChange={(e) => setProfile({...profile, name: e.target.value})}
            placeholder={t.name_placeholder}
            className="w-full bg-white dark:bg-slate-900 border-none rounded-[1.5rem] p-5 text-slate-800 dark:text-white focus:ring-2 focus:ring-agri-500 transition-all shadow-xl shadow-slate-200/40 dark:shadow-none"
          />
        </div>

        <div>
          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">{t.location}</label>
          <div className="flex gap-3 mb-3">
            <button 
              type="button"
              onClick={detectLocation}
              disabled={loading}
              className="flex-1 bg-agri-50 dark:bg-agri-950/40 text-agri-600 dark:text-agri-400 font-black py-4 px-4 rounded-2xl border border-agri-200 dark:border-agri-900/50 flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest transition-all active:scale-95"
            >
              <i className={`fa-solid ${loading ? 'fa-spinner animate-spin' : 'fa-location-crosshairs'}`}></i>
              {loading ? t.detecting : t.autoDetect}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input 
              type="text"
              required
              value={profile.district}
              onChange={(e) => setProfile({...profile, district: e.target.value})}
              placeholder={t.district}
              className="w-full bg-white dark:bg-slate-900 border-none rounded-2xl p-4 text-sm font-bold text-slate-800 dark:text-white shadow-md"
            />
            <input 
              type="text"
              required
              value={profile.state}
              onChange={(e) => setProfile({...profile, state: e.target.value})}
              placeholder={t.state}
              className="w-full bg-white dark:bg-slate-900 border-none rounded-2xl p-4 text-sm font-bold text-slate-800 dark:text-white shadow-md"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">{t.landArea}</label>
            <input 
              type="text"
              required
              value={profile.landArea}
              onChange={(e) => setProfile({...profile, landArea: e.target.value})}
              placeholder="e.g. 5 Acres"
              className="w-full bg-white dark:bg-slate-900 border-none rounded-[1.5rem] p-5 text-slate-800 dark:text-white shadow-xl shadow-slate-200/40 dark:shadow-none"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">{t.mainCrop}</label>
            <div className="relative">
              <select 
                value={profile.mainCrop}
                onChange={(e) => setProfile({...profile, mainCrop: e.target.value})}
                className="w-full bg-white dark:bg-slate-900 border-none rounded-[1.5rem] p-5 text-slate-800 dark:text-white shadow-xl shadow-slate-200/40 dark:shadow-none appearance-none font-bold"
              >
                {cropKeys.map(key => (
                  <option key={key} value={key}>{t[`crop_${key}`] || key}</option>
                ))}
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <i className="fa-solid fa-chevron-down"></i>
              </div>
            </div>
          </div>
        </div>

        <button 
          type="submit"
          className="w-full bg-agri-700 hover:bg-agri-800 text-white font-black py-5 rounded-[1.5rem] transition-all shadow-2xl shadow-agri-200 dark:shadow-none mt-8 active:scale-95 text-lg"
        >
          {t.completeSetup}
        </button>
      </form>
    </div>
  );
};

export default SignupPage;
