
import React, { useState, useEffect, useCallback } from 'react';
import { AppState, Mood, SessionData, MantraResponse } from './types';
import { MOODS, SESSION_DURATION } from './constants';
import { generateMantra, generateTTS, playMantraAudio } from './services/geminiService';
import Timer from './components/Timer';
import EnergyTracker from './components/EnergyTracker';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.WELCOME);
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [mantraData, setMantraData] = useState<MantraResponse | null>(null);
  const [history, setHistory] = useState<SessionData[]>([]);
  const [loadingText, setLoadingText] = useState('Aligning your frequencies...');

  // Initialize history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('one_minute_silence_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  const handleMoodSelect = async (mood: Mood) => {
    setSelectedMood(mood);
    setState(AppState.PREPARING);
    setLoadingText(`Crafting your ${mood.label.toLowerCase()} relief...`);
    
    try {
      const mantra = await generateMantra(mood.label);
      setMantraData(mantra);
      
      setLoadingText("Synthesizing your personal mantra...");
      const audioBase64 = await generateTTS(mantra.text);
      if (audioBase64) {
        // Pre-fetching or similar if needed, but we'll play it as the session starts
        (window as any)._mantraAudio = audioBase64;
      }
      
      setState(AppState.SESSION);
    } catch (error) {
      console.error("Preparation error", error);
      setState(AppState.MOOD_SELECTION);
    }
  };

  const handleSessionComplete = useCallback(() => {
    if (!selectedMood || !mantraData) return;

    const energyGainMap: Record<string, number> = {
      'stressed': 20,
      'fatigued': 30,
      'anxious': 25,
      'neutral': 15,
      'creative': 40,
      'happy': 50
    };

    const newSession: SessionData = {
      timestamp: Date.now(),
      moodId: selectedMood.id,
      energyLevel: energyGainMap[selectedMood.id] + (Math.random() * 20),
      mantra: mantraData.text
    };

    const updatedHistory = [...history, newSession].slice(-10); // Keep last 10
    setHistory(updatedHistory);
    localStorage.setItem('one_minute_silence_history', JSON.stringify(updatedHistory));
    
    setState(AppState.SUMMARY);
  }, [selectedMood, mantraData, history]);

  // Audio effect for session start
  useEffect(() => {
    if (state === AppState.SESSION && (window as any)._mantraAudio) {
      playMantraAudio((window as any)._mantraAudio);
      delete (window as any)._mantraAudio;
    }
  }, [state]);

  const reset = () => {
    setSelectedMood(null);
    setMantraData(null);
    setState(AppState.WELCOME);
  };

  const renderContent = () => {
    switch (state) {
      case AppState.WELCOME:
        return (
          <div className="flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-1000">
            <div className="relative">
               <div className="absolute -inset-4 bg-indigo-500/20 rounded-full blur-3xl animate-pulse-slow"></div>
               <h1 className="text-6xl md:text-8xl font-serif text-white relative">Silence.</h1>
            </div>
            <p className="text-slate-400 text-lg tracking-widest uppercase text-center max-w-xs">
              Raise your frequency in just one minute.
            </p>
            <button 
              onClick={() => setState(AppState.MOOD_SELECTION)}
              className="mt-12 px-8 py-4 bg-white text-slate-900 rounded-full font-medium tracking-widest hover:bg-indigo-50 transition-all active:scale-95"
            >
              BEGIN JOURNEY
            </button>
          </div>
        );

      case AppState.MOOD_SELECTION:
        return (
          <div className="w-full max-w-2xl px-6 animate-in slide-in-from-bottom-8 duration-700">
            <h2 className="text-3xl font-serif mb-2 text-center">How are you vibrating?</h2>
            <p className="text-slate-400 text-center mb-10">Select your current state to personalize your silence.</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {MOODS.map((mood) => (
                <button
                  key={mood.id}
                  onClick={() => handleMoodSelect(mood)}
                  className={`p-6 rounded-3xl bg-slate-800/50 border border-slate-700 hover:border-indigo-500 transition-all flex flex-col items-center justify-center group`}
                >
                  <span className="text-4xl mb-3 group-hover:scale-110 transition-transform">{mood.icon}</span>
                  <span className="font-medium text-slate-200">{mood.label}</span>
                </button>
              ))}
            </div>
          </div>
        );

      case AppState.PREPARING:
        return (
          <div className="flex flex-col items-center justify-center space-y-6">
            <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
            <p className="text-slate-300 font-medium animate-pulse">{loadingText}</p>
          </div>
        );

      case AppState.SESSION:
        return (
          <div className="flex flex-col items-center justify-center w-full max-w-md px-6 text-center animate-in fade-in duration-1000">
            <Timer duration={SESSION_DURATION} onComplete={handleSessionComplete} />
            <div className="mt-12 space-y-4">
              <p className="text-xl italic font-serif text-slate-200">"{mantraData?.text}"</p>
              <div className="flex items-center justify-center space-x-2 text-indigo-400 text-sm">
                <div className="flex space-x-1">
                  {[1,2,3].map(i => <div key={i} className="w-1 h-3 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: `${i*0.2}s`}}></div>)}
                </div>
                <span>Frequencies: {mantraData?.backgroundFrequency}</span>
              </div>
            </div>
          </div>
        );

      case AppState.SUMMARY:
        return (
          <div className="flex flex-col items-center justify-center w-full max-w-lg px-6 text-center animate-in slide-in-from-bottom-12 duration-700">
            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
              <span className="text-4xl">✨</span>
            </div>
            <h2 className="text-3xl font-serif mb-4">Frequency Elevated.</h2>
            <p className="text-indigo-300 text-lg mb-8 leading-relaxed italic">
              "{mantraData?.closingMessage}"
            </p>
            <div className="w-full bg-slate-800/30 rounded-3xl p-6 border border-slate-700/50 mb-8">
               <EnergyTracker history={history} />
            </div>
            <div className="flex space-x-4">
               <button 
                onClick={() => setState(AppState.TRACKER)}
                className="px-6 py-3 bg-slate-800 text-slate-200 rounded-full text-sm font-medium hover:bg-slate-700 transition-colors"
              >
                Full History
              </button>
              <button 
                onClick={reset}
                className="px-6 py-3 bg-white text-slate-900 rounded-full text-sm font-medium hover:bg-indigo-50 transition-all"
              >
                Return Home
              </button>
            </div>
          </div>
        );

      case AppState.TRACKER:
        return (
          <div className="w-full max-w-2xl px-6 animate-in fade-in duration-700">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-serif">Your Energy Core</h2>
              <button onClick={() => setState(AppState.SUMMARY)} className="text-slate-400 hover:text-white transition-colors">Close</button>
            </div>
            <div className="bg-slate-800/40 rounded-3xl p-8 border border-slate-700/50 mb-8">
               <EnergyTracker history={history} />
            </div>
            <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
              {history.slice().reverse().map((session, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-800/20 rounded-2xl border border-slate-700/30">
                  <div className="flex flex-col">
                    <span className="text-xs text-slate-500">{new Date(session.timestamp).toLocaleString()}</span>
                    <span className="text-sm font-medium text-slate-200 truncate max-w-[200px]">{session.mantra}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs uppercase tracking-tighter text-indigo-400">Freq Gain</span>
                    <div className="text-lg font-serif text-white">+{Math.round(session.energyLevel)}Hz</div>
                  </div>
                </div>
              ))}
            </div>
            <button 
              onClick={reset}
              className="w-full mt-8 py-4 bg-white text-slate-900 rounded-full font-medium hover:bg-indigo-50 transition-all"
            >
              Start New Session
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center relative overflow-hidden bg-[#0a0f1d]">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-600/10 rounded-full blur-[100px]"></div>
      </div>

      <main className="relative z-10 w-full flex items-center justify-center flex-1 py-12">
        {renderContent()}
      </main>

      {/* Footer Branding */}
      <footer className="relative z-10 py-6 text-slate-600 text-[10px] tracking-[0.3em] uppercase">
        One Minute Silence &copy; 2024
      </footer>
    </div>
  );
};

export default App;
