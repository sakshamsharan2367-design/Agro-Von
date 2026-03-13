
import { GoogleGenAI, Modality } from "@google/genai";
import React, { useEffect, useRef, useState } from 'react';
import { translations } from '../translations';
import { Language } from '../types';
import { LANGUAGES } from '../constants';

interface Message {
  role: 'user' | 'bot';
  text: string;
  image?: string;
}

interface AgroBotProps {
  language: Language;
  onClose: () => void;
  startListening?: boolean;
}

// Audio Utilities for PCM Decoding
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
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

const AgroBot: React.FC<AgroBotProps> = ({ language, onClose, startListening = false }) => {
  const t = translations[language];
  
  const greetings: Record<Language, string> = {
    en: "Hello! I am Agro-Von's AI, your farming assistant. How can I help you today?",
    hi: "नमस्ते! मैं एग्रो-वोन एआई हूँ। मैं आपकी कैसे मदद कर सकती हूँ?",
    te: "నమస్కారం! నేను అగ్రో-వాన్ AIని. మీకు ఎలా సహాయం చేయగలను?",
    pa: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਐਗਰੋ-ਵੋਨ AI ਹਾਂ। ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਮਦਦ ਕਰ ਸਕਦੀ ਹਾਂ?",
    bho: "नमस्कार! हम एग्रो-वोन AI हईं। हम तोहार का मदद कर सकीला?"
  };

  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', text: greetings[language] }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<number | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const isRequestingRef = useRef(false);
  const audioQueueRef = useRef<string[]>([]);
  const isAudioPlayingRef = useRef(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const playNextInQueue = async () => {
    if (audioQueueRef.current.length === 0 || isAudioPlayingRef.current) {
      if (audioQueueRef.current.length === 0 && !isAudioPlayingRef.current) {
        setIsSpeaking(null);
      }
      return;
    }

    isAudioPlayingRef.current = true;
    const nextText = audioQueueRef.current.shift();
    if (!nextText) {
      isAudioPlayingRef.current = false;
      playNextInQueue();
      return;
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const voiceName = 'Puck'; // Female persona
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: nextText }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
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
        source.onended = () => {
          isAudioPlayingRef.current = false;
          playNextInQueue();
        };
        source.start();
      } else {
        isAudioPlayingRef.current = false;
        playNextInQueue();
      }
    } catch (err) {
      isAudioPlayingRef.current = false;
      playNextInQueue();
    }
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      
      const langCodes: Record<string, string> = {
        en: 'en-IN', hi: 'hi-IN', pa: 'pa-IN', te: 'te-IN', bho: 'hi-IN'
      };
      
      recognitionRef.current.lang = langCodes[language] || 'en-IN';

      recognitionRef.current.onresult = (event: any) => {
        const result = event.results[event.results.length - 1];
        if (result.isFinal) {
          const transcript = result[0].transcript;
          if (transcript && transcript.trim().length > 1) {
            recognitionRef.current?.stop();
            setIsListening(false);
            handleSend(transcript);
          }
        }
      };

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, [language]);

  // Voice activation watch
  useEffect(() => {
    if (startListening) {
      // Small timeout to ensure browser is ready for speech session
      const t = setTimeout(toggleListening, 500);
      return () => clearTimeout(t);
    }
  }, [startListening]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (isAudioPlayingRef.current) {
        audioQueueRef.current = [];
        isAudioPlayingRef.current = false;
        setIsSpeaking(null);
      }
      
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (e) { 
        console.error("Speech Recognition Error:", e);
        setIsListening(false);
      }
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async (overrideInput?: string) => {
    if (isRequestingRef.current) return;
    
    const textToSend = (overrideInput || input).trim();
    if (!textToSend && !selectedImage) return;

    isRequestingRef.current = true;
    setIsTyping(true);
    
    const userMsg: Message = { 
      role: 'user', 
      text: textToSend || (selectedImage ? "Analyze this image" : ""), 
      image: selectedImage || undefined 
    };
    
    setInput('');
    setSelectedImage(null);
    setIsListening(false);

    let targetIndex = -1;
    setMessages(prev => {
      targetIndex = prev.length + 1;
      return [...prev, userMsg, { role: 'bot', text: '' }];
    });

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      let contents: any;
      
      if (selectedImage) {
        const base64Data = selectedImage.split(',')[1];
        const mimeType = selectedImage.split(';')[0].split(':')[1];
        contents = {
          parts: [
            { inlineData: { data: base64Data, mimeType } },
            { text: `Identify this agricultural issue and suggest solutions in ${LANGUAGES.find(l=>l.id===language)?.label}.` }
          ]
        };
      } else {
        contents = {
          parts: [{ text: textToSend }]
        };
      }

      const systemInstruction = `
        You are Agro-Von AI, a female agricultural expert. 
        Always reply in ${LANGUAGES.find(l=>l.id===language)?.label}.
        Keep responses concise, actionable, and formatted with bullet points for easy reading.
        Focus on crops, soil health, weather impacts, and mandi prices.
      `;

      const streamResponse = await ai.models.generateContentStream({
        model: 'gemini-3-flash-preview',
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.4,
        }
      });

      let fullText = '';
      let sentenceBuffer = '';
      const autoSpeak = !!overrideInput;
      
      if (autoSpeak) setIsSpeaking(targetIndex);

      for await (const chunk of streamResponse) {
        const chunkText = chunk.text || "";
        fullText += chunkText;
        sentenceBuffer += chunkText;

        setMessages(prev => {
          const updated = [...prev];
          if (updated[targetIndex]) {
            updated[targetIndex] = { ...updated[targetIndex], text: fullText };
          }
          return updated;
        });

        if (autoSpeak && /[.!?]\s|[\u0964]/.test(sentenceBuffer)) {
          const sentences = sentenceBuffer.split(/([.!?]\s|[\u0964])/);
          for (let i = 0; i < sentences.length - 1; i += 2) {
            const sentence = sentences[i] + (sentences[i+1] || '');
            if (sentence.trim()) {
              audioQueueRef.current.push(sentence.trim());
              playNextInQueue();
            }
          }
          sentenceBuffer = sentences[sentences.length - 1];
        }
      }

      if (autoSpeak && sentenceBuffer.trim()) {
        audioQueueRef.current.push(sentenceBuffer.trim());
        playNextInQueue();
      }

    } catch (err) {
      console.error("AgroBot Stream Error:", err);
      setMessages(prev => {
        const updated = [...prev];
        if (updated[targetIndex]) {
          updated[targetIndex] = { role: 'bot', text: "Error connecting to Agro-Von AI. Please check your network." };
        }
        return updated;
      });
    } finally {
      setIsTyping(false);
      isRequestingRef.current = false;
    }
  };

  const manualReadAloud = (text: string, index: number) => {
    if (isSpeaking === index) {
      setIsSpeaking(null);
      audioQueueRef.current = [];
      isAudioPlayingRef.current = false;
      return;
    }
    
    setIsSpeaking(index);
    audioQueueRef.current = text.split(/([.!?]\s|[\u0964])/).filter(s => s.trim().length > 1);
    playNextInQueue();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex flex-col max-w-md mx-auto h-full animate-in fade-in slide-in-from-bottom duration-300">
      <div className="bg-white dark:bg-slate-900 flex-1 flex flex-col shadow-2xl relative overflow-hidden">
        
        {isListening && (
          <div className="absolute inset-0 z-[60] bg-agri-800/95 backdrop-blur-2xl flex flex-col items-center justify-center text-white p-10 text-center animate-in fade-in duration-500">
            <div className="relative mb-20">
               <div className="w-48 h-48 rounded-full bg-white/10 animate-ping absolute inset-0"></div>
               <div className="w-48 h-48 rounded-full bg-white shadow-[0_0_80px_rgba(255,255,255,0.4)] flex items-center justify-center text-agri-700 relative z-10">
                 <i className="fa-solid fa-microphone text-6xl"></i>
               </div>
            </div>
            <h3 className="text-4xl font-black mb-4 tracking-tighter uppercase italic">Listening</h3>
            <p className="text-agri-100 text-xl font-medium opacity-90">{LANGUAGES.find(l => l.id === language)?.label}</p>
            <button onClick={toggleListening} className="mt-20 px-12 py-5 bg-white/10 hover:bg-white/20 border border-white/30 rounded-full font-black uppercase tracking-widest transition-all active:scale-95">Cancel</button>
          </div>
        )}

        <div className="p-6 flex justify-between items-center bg-agri-700 text-white shadow-2xl relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center border border-white/30 rotate-3 shadow-lg">
              <i className="fa-solid fa-robot text-2xl"></i>
            </div>
            <div>
              <h2 className="font-black leading-none mb-1 text-xl tracking-tight">Agro-Von AI</h2>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-agri-100">Assistant Online</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all active:scale-90">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar bg-slate-50 dark:bg-slate-950 transition-colors">
          {messages.map((m, i) => (
            <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-4 duration-500`}>
              {m.image && <img src={m.image} className="mb-3 max-w-[80%] rounded-[2.5rem] shadow-2xl border-4 border-white dark:border-slate-800" alt="Upload" />}
              <div className="max-w-[88%]">
                <div className={`p-5 rounded-[2rem] shadow-sm transition-all ${
                  m.role === 'user' 
                    ? 'bg-agri-600 text-white rounded-tr-none font-medium' 
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-tl-none shadow-md'
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.text || (i === messages.length - 1 && isTyping ? '...' : '')}</p>
                </div>
                {m.role === 'bot' && m.text && (
                  <button onClick={() => manualReadAloud(m.text, i)} className={`flex items-center gap-2 mt-3 px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${isSpeaking === i ? 'bg-agri-500 text-white shadow-lg' : 'text-agri-600 dark:text-agri-400 hover:bg-agri-50 dark:hover:bg-slate-800 border border-transparent hover:border-agri-100'}`}>
                    <i className={`fa-solid ${isSpeaking === i ? 'fa-volume-high animate-pulse' : 'fa-play'}`}></i>
                    {isSpeaking === i ? 'Speaking...' : 'Read Aloud'}
                  </button>
                )}
              </div>
            </div>
          ))}
          {isTyping && !messages[messages.length-1].text && (
            <div className="flex justify-start">
              <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl rounded-tl-none flex gap-2 shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="w-2.5 h-2.5 bg-agri-500 rounded-full animate-bounce"></div>
                <div className="w-2.5 h-2.5 bg-agri-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2.5 h-2.5 bg-agri-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          )}
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 shadow-inner relative z-10 pb-10">
          {selectedImage && (
            <div className="mb-5 relative inline-block animate-in zoom-in duration-300">
              <img src={selectedImage} className="w-32 h-32 object-cover rounded-[2rem] border-4 border-agri-500 shadow-2xl" alt="Preview" />
              <button onClick={() => setSelectedImage(null)} className="absolute -top-3 -right-3 bg-red-500 text-white w-9 h-9 rounded-full flex items-center justify-center shadow-lg border-4 border-white dark:border-slate-900">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
          )}
          <div className="flex items-center gap-3">
            <input type="file" accept="image/*" capture="environment" hidden ref={fileInputRef} onChange={handleImageSelect} />
            <button onClick={() => fileInputRef.current?.click()} className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center hover:text-agri-600 transition-all active:scale-90 shadow-sm">
              <i className="fa-solid fa-camera text-2xl"></i>
            </button>
            <button onClick={toggleListening} className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all active:scale-90 ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-agri-600 text-white hover:bg-agri-700'}`}>
              <i className="fa-solid fa-microphone text-2xl"></i>
            </button>
            <div className="flex-1 relative">
              <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder={t.askBot} className="w-full bg-slate-100 dark:bg-slate-800 rounded-3xl py-4 px-6 pr-14 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-agri-500 dark:text-white shadow-inner border-none" />
              <button onClick={() => handleSend()} disabled={(!input.trim() && !selectedImage) || isTyping} className={`absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${(input.trim() || selectedImage) && !isTyping ? 'bg-agri-600 text-white shadow-lg' : 'text-slate-300 bg-transparent'}`}>
                <i className="fa-solid fa-paper-plane text-lg"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgroBot;
