import React from 'react';
import { Mic, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const VoiceFloatingButton: React.FC = () => {
  const { isVoiceAssistantOpen, setIsVoiceAssistantOpen, t } = useApp();

  if (isVoiceAssistantOpen) return null;

  return (
    <button
      id="floating-voice-assistant-btn"
      onClick={() => setIsVoiceAssistantOpen(true)}
      title={t('voiceAssistant', 'AI Voice Assistant')}
      className="fixed bottom-6 right-6 z-40 flex items-center space-x-2.5 px-4 py-3 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-amber-400 rounded-full shadow-2xl hover:shadow-amber-500/20 border border-amber-500/40 hover:border-amber-400 hover:scale-105 active:scale-95 transition-all duration-200 group"
    >
      <div className="relative flex items-center justify-center w-7 h-7 rounded-full bg-amber-400 text-slate-950">
        <Mic className="w-4 h-4" />
        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
      </div>

      <div className="flex flex-col items-start pr-1">
        <div className="flex items-center space-x-1">
          <span className="text-xs font-bold text-white tracking-wide">{t('voiceAssistant', 'AI Voice Assistant')}</span>
          <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
        </div>
        <span className="text-[10px] text-slate-300 font-medium">Click or speak command</span>
      </div>
    </button>
  );
};
