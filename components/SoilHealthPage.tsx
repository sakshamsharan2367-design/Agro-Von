
import React, { useState, useCallback, useRef } from 'react';
import { Language, AgroBozoResponse } from '../types';
import { translations } from '../translations';
import { GoogleGenAI, Modality } from "@google/genai";

interface SoilHealthPageProps {
  language: Language;
}

// Audio Utilities for TTS summary
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const SoilHealthPage: React.FC<SoilHealthPageProps> = ({ language }) => {
  const t = translations[language];
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('--:--');
  const [deviceData, setDeviceData] = useState<AgroBozoResponse | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  const extractJson = (text: string) => {
    try {
      const cleaned = text.replace(/```json|```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.error("JSON extraction failed in SoilHealth", e);
      return null;
    }
  };

  const syncWithAgroBozo = async () => {
    setIsSyncing(true);
    
    // Simulate Incoming ESP32 REST API Packet
    const rawPacket = {
      device_id: "AGROBOZO_001",
      timestamp: new Date().toISOString(),
      temperature: Math.floor(Math.random() * 20) + 15,
      moisture: Math.floor(Math.random() * 40) + 20,
      nitrogen: Math.floor(Math.random() * 60) + 30,
      phosphorus: Math.floor(Math.random() * 30) + 15,
      potassium: Math.floor(Math.random() * 100) + 100,
    };

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const systemInstruction = `
        You are Agro-Bozo Integration AI.
        You handle real-time agricultural sensor data coming from an ESP32 device.
        Respond in ${language === 'en' ? 'English' : language === 'hi' ? 'Hindi' : 'the farmer\'s language'}.
        
        LEVEL CLASSIFICATION:
        Nitrogen: <40 LOW | 40–80 MEDIUM | >80 GOOD
        Phosphorus: <20 LOW | 20–40 GOOD | >40 HIGH
        Potassium: <120 LOW | 120–200 GOOD | >200 HIGH
        Moisture: <35 LOW | 35–65 GOOD | >65 HIGH
        Temperature: <15 LOW | 15–35 GOOD | >35 HIGH

        OUTPUT FORMAT (JSON ONLY):
        {
          "device_status": "connected",
          "timestamp": "ISO_STRING",
          "sensor_data": {"temperature": N, "moisture": N, "nitrogen": N, "phosphorus": N, "potassium": N},
          "levels": {"temperature": "S", "moisture": "S", "nitrogen": "S", "phosphorus": "S", "potassium": "S"},
          "alerts": ["string"],
          "recommendations": [{"text": "string", "urgency": "HIGH/MEDIUM/LOW"}],
          "voice_summary": "Concise summary for the farmer"
        }
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Process this Agro-Bozo sensor packet: ${JSON.stringify(rawPacket)}`,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json"
        }
      });

      const data = extractJson(response.text || "");
      if (data) {
        setDeviceData(data);
        setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } else {
        alert("Received malformed response from AI integration.");
      }
      
    } catch (err) {
      console.error("Agro-Bozo Sync Failed:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  const playVoiceSummary = async () => {
    if (!deviceData?.voice_summary) return;
    setIsSpeaking(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: deviceData.voice_summary }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        const ctx = audioContextRef.current;
        const audioBuffer = await decodeAudioData(decodeBase64(base64Audio), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.onended = () => setIsSpeaking(false);
        source.start();
      }
    } catch (err) {
      console.error("TTS Error:", err);
      setIsSpeaking(false);
    }
  };

  const params = [
    { key: 'nitrogen', name: t.nitrogen, icon: 'fa-vial', color: 'text-amber-500', unit: 'kg/ha' },
    { key: 'phosphorus', name: t.phosphorus, icon: 'fa-flask', color: 'text-purple-500', unit: 'kg/ha' },
    { key: 'potassium', name: t.potassium, icon: 'fa-seedling', color: 'text-green-500', unit: 'kg/ha' },
    { key: 'moisture', name: t.soilMoisture, icon: 'fa-droplet', color: 'text-blue-500', unit: '%' },
    { key: 'temperature', name: t.temperature, icon: 'fa-temperature-half', color: 'text-red-500', unit: '°C' },
  ];

  return (
    <div className="p-6 space-y-10 bg-slate-50 dark:bg-slate-950 min-h-full pb-32 transition-colors duration-500">
      <div className="flex justify-between items-start pt-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-none mb-1 uppercase italic">
            {t.soilParams}
          </h2>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${deviceData ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              {deviceData ? `${t.connected}: AGROBOZO_001` : t.disconnected}
            </p>
          </div>
        </div>
        <button 
          onClick={syncWithAgroBozo}
          disabled={isSyncing}
          className={`px-5 py-3 rounded-2xl flex items-center gap-2 font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 shadow-lg ${
            isSyncing 
              ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed' 
              : 'bg-agri-600 text-white shadow-agri-200 hover:bg-agri-700'
          }`}
        >
          <i className={`fa-solid fa-microchip ${isSyncing ? 'animate-spin' : ''}`}></i>
          {isSyncing ? t.syncing : t.syncNow}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-5">
        {params.map((p, i) => {
          const val = deviceData?.sensor_data[p.key as keyof typeof deviceData.sensor_data];
          const level = deviceData?.levels[p.key as keyof typeof deviceData.levels];
          return (
            <div key={i} className={`bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 rounded-[2.5rem] p-6 relative overflow-hidden shadow-sm group hover:border-agri-200 dark:hover:border-white/10 transition-all ${isSyncing ? 'opacity-50 blur-[1px]' : ''}`}>
              <div className="flex justify-between items-start mb-5">
                <div className={`w-12 h-12 bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110`}>
                  <i className={`fa-solid ${p.icon} text-xl ${p.color}`}></i>
                </div>
                {level && (
                  <div className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-tighter ${
                    level === 'LOW' ? 'bg-red-50 text-red-500' :
                    level === 'MEDIUM' ? 'bg-amber-50 text-amber-500' :
                    'bg-green-50 text-green-500'
                  }`}>
                    {level}
                  </div>
                )}
              </div>
              <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-wider">{p.name}</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">
                  {val ?? '--'}
                </span>
                <span className="text-slate-400 text-[10px] font-bold uppercase">{p.unit}</span>
              </div>
            </div>
          );
        })}
      </div>

      {deviceData && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-700">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-white/5 shadow-sm">
            <div className="flex justify-between items-start mb-6">
              <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight uppercase italic flex items-center gap-3">
                <div className="w-2 h-8 bg-agri-600 rounded-full"></div>
                {t.hardware_alerts}
              </h3>
              <button 
                onClick={playVoiceSummary}
                disabled={isSpeaking}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isSpeaking ? 'bg-agri-100 text-agri-600' : 'bg-agri-600 text-white shadow-lg shadow-agri-200'}`}
              >
                <i className={`fa-solid ${isSpeaking ? 'fa-volume-high animate-pulse' : 'fa-play'}`}></i>
              </button>
            </div>
            
            <div className="space-y-4">
              {deviceData.recommendations.map((rec, i) => (
                <div key={i} className={`p-5 rounded-3xl flex gap-4 border ${
                  rec.urgency === 'HIGH' ? 'bg-red-50 border-red-100' : 
                  rec.urgency === 'MEDIUM' ? 'bg-amber-50 border-amber-100' : 
                  'bg-green-50 border-green-100'
                }`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    rec.urgency === 'HIGH' ? 'bg-red-500 text-white' : 
                    rec.urgency === 'MEDIUM' ? 'bg-amber-500 text-white' : 
                    'bg-green-500 text-white'
                  }`}>
                    <i className="fa-solid fa-circle-exclamation"></i>
                  </div>
                  <div>
                    <p className={`text-[9px] font-black uppercase tracking-widest mb-1 ${
                      rec.urgency === 'HIGH' ? 'text-red-600' : 
                      rec.urgency === 'MEDIUM' ? 'text-amber-600' : 
                      'text-green-600'
                    }`}>
                      {rec.urgency} URGENCY
                    </p>
                    <p className="text-sm font-bold text-slate-700">{rec.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SoilHealthPage;
