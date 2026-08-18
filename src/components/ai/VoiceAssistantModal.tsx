import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  X,
  Bot,
  User,
  Zap,
  RotateCcw,
  Languages,
  Activity,
  Compass,
  ArrowRight,
  ShieldAlert,
  HelpCircle,
  Package,
  Layers,
  BarChart3,
  Sliders,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../../utils/translations';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  actionTaken?: string;
  suggestions?: string[];
}

export const VoiceAssistantModal: React.FC = () => {
  const {
    language,
    setLanguage,
    t,
    isVoiceAssistantOpen,
    setIsVoiceAssistantOpen,
    executeVoiceAction,
    activeTab,
    selectedCategory,
    cartCount,
    orders,
    products,
  } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: t(
        'voiceAssistantSubtitle',
        'Hello! I am your AI Voice Assistant for the Smart Warehouse. Speak to me or click any direct voice command below to navigate and inspect stock.'
      ),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestions: [
        '🚀 Navigate: Warehouse Command Hub',
        '⚡ Show Deals Under ₹500',
        '📦 Track Live Orders',
        '🎧 Find Wireless Headphones',
        '🧠 Open AI Decision Engine',
        '📊 View Bottleneck Analytics',
      ],
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [lastActionStatus, setLastActionStatus] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const currentLangConfig =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  // Helper sound chime using Web Audio API
  const playChime = (frequency = 580, type: OscillatorType = 'sine') => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(frequency * 1.5, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {
      // Audio context might be restricted before user interaction
    }
  };

  // Speak text using Web Speech API
  const speakText = (text: string) => {
    if (!autoSpeak || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = currentLangConfig.speechLangCode || 'en-US';
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  };

  // Explicitly request microphone permission and initialize SpeechRecognition
  const startListening = async () => {
    setPermissionError(null);

    // 1. First attempt to prompt for browser microphone permission
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Release stream after permission confirmation
        stream.getTracks().forEach((track) => track.stop());
      } catch (err: any) {
        console.warn('Microphone permission request issue:', err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setPermissionError(
            'Microphone access was denied. Please allow microphone permission in your browser address bar, or use the instant voice command buttons below.'
          );
        }
      }
    }

    // 2. Initialize Speech Recognition
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setPermissionError(
        'Speech recognition is not supported in this browser. You can click the voice navigation buttons or type your command below.'
      );
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = currentLangConfig.speechLangCode || 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setPermissionError(null);
        playChime(640);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          playChime(880);
          handleSendMessage(transcript);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setPermissionError(
            'Microphone permission is blocked or unavailable in this environment. You can use the instant voice command chips below with full speech output.'
          );
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error('Failed to start speech recognition:', err);
      setIsListening(false);
      setPermissionError(
        'Could not access microphone directly. You can click any of the voice command buttons below to navigate and hear voice responses.'
      );
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  // Clean up recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const handleSendMessage = async (textToSend?: string) => {
    const userText = (textToSend || inputText).trim();
    if (!userText) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsThinking(true);
    setLastActionStatus(null);

    // Direct client-side voice action parsing fallback for instant responsiveness
    const cleanLower = userText.toLowerCase();
    let directClientAction: { type: string; payload?: string } | null = null;
    let localSpeechText: string | null = null;

    if (cleanLower.includes('warehouse') || cleanLower.includes('picking') || cleanLower.includes('qc') || cleanLower.includes('command hub')) {
      directClientAction = { type: 'NAVIGATE', payload: 'warehouse' };
      localSpeechText = 'Navigating to Smart Warehouse Operations Command Hub with real-time wave picking and QC inspection lines.';
    } else if (cleanLower.includes('order') || cleanLower.includes('track') || cleanLower.includes('delivery')) {
      directClientAction = { type: 'NAVIGATE', payload: 'orders' };
      localSpeechText = 'Opening your Live Order Tracking Timeline and dispatch pipeline.';
    } else if (cleanLower.includes('decision') || cleanLower.includes('inventory engine') || cleanLower.includes('bottleneck')) {
      directClientAction = { type: 'NAVIGATE', payload: 'decisions' };
      localSpeechText = 'Opening the AI Stock Allocation Decision Engine.';
    } else if (cleanLower.includes('analytic') || cleanLower.includes('metrics') || cleanLower.includes('stats')) {
      directClientAction = { type: 'NAVIGATE', payload: 'analytics' };
      localSpeechText = 'Opening Warehouse Bottleneck Analytics and Performance Visualizers.';
    } else if (cleanLower.includes('500') || cleanLower.includes('cheap') || cleanLower.includes('deals under')) {
      directClientAction = { type: 'FILTER_PRICE', payload: '500' };
      localSpeechText = 'Showing verified warehouse deals priced under ₹500 with instant dispatch.';
    } else if (cleanLower.includes('electronics') || cleanLower.includes('headphone') || cleanLower.includes('earbud')) {
      directClientAction = { type: 'FILTER_CATEGORY', payload: 'Electronics' };
      localSpeechText = 'Filtering catalog to high-grade Electronics and audio gear.';
    } else if (cleanLower.includes('fashion') || cleanLower.includes('shirt') || cleanLower.includes('clothing')) {
      directClientAction = { type: 'FILTER_CATEGORY', payload: 'Fashion' };
      localSpeechText = 'Filtering catalog to 100% combed cotton Fashion collections.';
    } else if (cleanLower.includes('cart') || cleanLower.includes('bag') || cleanLower.includes('checkout')) {
      directClientAction = { type: 'NAVIGATE', payload: 'cart' };
      localSpeechText = 'Opening your Shopping Cart and express checkout drawer.';
    } else if (cleanLower.includes('surge') || cleanLower.includes('simulate')) {
      directClientAction = { type: 'SIMULATE_SURGE' };
      localSpeechText = 'Executing multi-zone simulated peak inventory surge scenario!';
    }

    try {
      const response = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          language,
          context: {
            activeTab,
            selectedCategory,
            cartCount,
            totalOrders: orders.length,
            totalCatalogProducts: products.length,
          },
        }),
      });

      const data = await response.json();
      const aiText = data.speechText || localSpeechText || 'I processed your request.';
      const action = data.action && data.action.type !== 'NONE' ? data.action : directClientAction;

      if (action && action.type !== 'NONE') {
        executeVoiceAction(action);
        setLastActionStatus(`Executed ${action.type}: ${action.payload || 'Completed'}`);
      }

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: aiText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionTaken:
          action && action.type !== 'NONE'
            ? `✓ Action Executed: ${action.type} (${action.payload || 'Success'})`
            : undefined,
        suggestions: data.suggestions || [
          '🚀 Go to Warehouse Ops Hub',
          '⚡ Show Deals Under ₹500',
          '📦 Track Live Orders',
        ],
      };

      setMessages((prev) => [...prev, assistantMessage]);
      speakText(aiText);
    } catch (error) {
      console.error('AI assistant error:', error);
      const fallbackText = localSpeechText || 'Processed your voice request for catalog navigation.';
      if (directClientAction) {
        executeVoiceAction(directClientAction);
        setLastActionStatus(`Executed ${directClientAction.type}`);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          sender: 'assistant',
          text: fallbackText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actionTaken: directClientAction ? `✓ Action Executed: ${directClientAction.type}` : undefined,
        },
      ]);
      speakText(fallbackText);
    } finally {
      setIsThinking(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'assistant',
        text: t(
          'voiceAssistantSubtitle',
          'AI Voice Assistant reset. How can I assist you with warehouse inventory and catalog today?'
        ),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: [
          '🚀 Navigate: Warehouse Command Hub',
          '⚡ Show Deals Under ₹500',
          '📦 Track Live Orders',
        ],
      },
    ]);
    setLastActionStatus(null);
  };

  // Instant Quick Voice Commands
  const QUICK_VOICE_COMMANDS = [
    {
      label: 'Warehouse Command',
      icon: Layers,
      command: 'Take me to warehouse operations hub',
      color: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    },
    {
      label: 'Deals Under ₹500',
      icon: Zap,
      command: 'Show me warehouse deals under 500',
      color: 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold',
    },
    {
      label: 'Live Orders',
      icon: Package,
      command: 'Track my live orders',
      color: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    },
    {
      label: 'Electronics',
      icon: Sparkles,
      command: 'Find wireless earbuds and electronics',
      color: 'bg-blue-600 hover:bg-blue-700 text-white',
    },
    {
      label: 'AI Decisions',
      icon: Activity,
      command: 'Open AI decision engine',
      color: 'bg-purple-600 hover:bg-purple-700 text-white',
    },
    {
      label: 'Simulate Surge',
      icon: BarChart3,
      command: 'Simulate peak inventory surge',
      color: 'bg-rose-600 hover:bg-rose-700 text-white',
    },
  ];

  if (!isVoiceAssistantOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-md animate-fadeIn">
      <div
        id="voice-assistant-modal"
        className="relative flex flex-col w-full max-w-2xl h-[650px] max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-400 via-orange-500 to-amber-600 shadow-md">
              <Sparkles className="w-5 h-5 text-slate-950 animate-pulse" />
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  {t('voiceAssistant', 'AI Voice & Command Assistant')}
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-black bg-amber-400 text-slate-950 rounded uppercase tracking-wider">
                  Live Spoken
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {currentLangConfig.flag} {currentLangConfig.nativeName} • Voice Navigation & Stock AI
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Language Switcher Quick Tool */}
            <div className="relative group">
              <button
                id="voice-lang-select"
                className="flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors border border-slate-700 cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5 text-amber-400" />
                <span>{currentLangConfig.name}</span>
              </button>
              <div className="absolute right-0 top-full mt-1 hidden group-hover:block w-48 bg-slate-900 border border-slate-700 rounded-2xl shadow-xl py-1.5 z-30 max-h-60 overflow-y-auto">
                {SUPPORTED_LANGUAGES.map((langOpt) => (
                  <button
                    key={langOpt.code}
                    onClick={() => setLanguage(langOpt.code)}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-xs text-left hover:bg-slate-800 transition-colors cursor-pointer ${
                      language === langOpt.code ? 'text-amber-400 font-bold bg-slate-800/80' : 'text-slate-200'
                    }`}
                  >
                    <span>
                      {langOpt.flag} {langOpt.nativeName}
                    </span>
                    {language === langOpt.code && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Audio output toggle */}
            <button
              id="voice-speech-toggle"
              onClick={() => setAutoSpeak(!autoSpeak)}
              title={autoSpeak ? 'Mute AI Voice Speech' : 'Enable AI Voice Speech'}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                autoSpeak ? 'text-amber-400 bg-slate-800 hover:bg-slate-700' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Reset chat */}
            <button
              id="voice-reset-btn"
              onClick={handleClearHistory}
              title={t('clearChat', 'Reset Assistant')}
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Close button */}
            <button
              id="voice-close-btn"
              onClick={() => setIsVoiceAssistantOpen(false)}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Voice Navigation Bar */}
        <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1 shrink-0">
            <Compass className="w-3.5 h-3.5 text-amber-600" />
            Spoken Nav:
          </span>
          {QUICK_VOICE_COMMANDS.map((cmd, idx) => {
            const Icon = cmd.icon;
            return (
              <button
                key={idx}
                onClick={() => handleSendMessage(cmd.command)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium shadow-2xs flex items-center gap-1.5 shrink-0 transition-transform active:scale-95 cursor-pointer ${cmd.color}`}
              >
                <Icon className="w-3 h-3" />
                <span>{cmd.label}</span>
              </button>
            );
          })}
        </div>

        {/* Permission / Help alert if microphone blocked */}
        {permissionError && (
          <div className="mx-4 mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2 animate-fadeIn">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-bold">Microphone Note:</div>
              <div>{permissionError}</div>
              <div className="mt-1 flex items-center gap-2">
                <button
                  onClick={startListening}
                  className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[11px] font-semibold cursor-pointer"
                >
                  Retry Mic Access
                </button>
                <span className="text-[11px] text-amber-700">or click any top navigation command</span>
              </div>
            </div>
          </div>
        )}

        {/* Chat Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}
            >
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-xl shrink-0 ${
                  msg.sender === 'user' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-900 text-amber-400'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className="max-w-[82%] space-y-2">
                <div
                  className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none shadow-sm'
                      : 'bg-white text-slate-800 border border-slate-200/90 rounded-tl-none shadow-sm'
                  }`}
                >
                  <p>{msg.text}</p>

                  {msg.actionTaken && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center space-x-1.5 text-xs text-emerald-700 font-bold bg-emerald-50 px-2 py-1 rounded-lg">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{msg.actionTaken}</span>
                    </div>
                  )}
                </div>

                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.suggestions.map((sug, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(sug)}
                        className="text-xs px-2.5 py-1 bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-900 border border-slate-200 hover:border-amber-300 rounded-full transition-all shadow-2xs font-medium cursor-pointer"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                )}

                <span className="text-[10px] text-slate-400 block px-1">{msg.timestamp}</span>
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex items-start space-x-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-slate-900 text-amber-400">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3.5 bg-white text-slate-600 rounded-2xl rounded-tl-none border border-slate-200 shadow-sm flex items-center space-x-2 text-xs">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 rounded-full bg-amber-500 animate-bounce"></div>
                  <div className="w-2 h-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.4s]"></div>
                </div>
                <span>{t('processingAI', 'AI analyzing warehouse nodes, catalog & dispatch paths...')}</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Audio Wave Visualizer when Mic is Active */}
        {isListening && (
          <div className="px-6 py-3 bg-amber-500/15 border-t border-amber-300 flex items-center justify-between animate-fadeIn">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1.5 h-6">
                <span className="w-1.5 bg-amber-600 rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-3"></span>
                <span className="w-1.5 bg-amber-600 rounded-full animate-[pulse_0.4s_ease-in-out_infinite] h-6"></span>
                <span className="w-1.5 bg-amber-600 rounded-full animate-[pulse_0.8s_ease-in-out_infinite] h-4"></span>
                <span className="w-1.5 bg-amber-600 rounded-full animate-[pulse_0.5s_ease-in-out_infinite] h-2"></span>
                <span className="w-1.5 bg-amber-600 rounded-full animate-[pulse_0.7s_ease-in-out_infinite] h-6"></span>
                <span className="w-1.5 bg-amber-600 rounded-full animate-[pulse_0.4s_ease-in-out_infinite] h-4"></span>
              </div>
              <span className="text-xs font-bold text-amber-950 tracking-wide">
                {t('listening', 'Listening now... Speak your warehouse command')}
              </span>
            </div>
            <button
              onClick={stopListening}
              className="text-xs font-bold bg-amber-600 text-white px-3 py-1 rounded-full hover:bg-amber-700 cursor-pointer"
            >
              Finish Speaking
            </button>
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center space-x-2"
          >
            <button
              id="voice-mic-trigger"
              type="button"
              onClick={toggleListening}
              className={`p-3.5 rounded-2xl transition-all shadow-md cursor-pointer flex items-center justify-center ${
                isListening
                  ? 'bg-rose-600 text-white animate-pulse ring-4 ring-rose-200'
                  : 'bg-slate-900 hover:bg-slate-800 text-amber-400 hover:scale-105'
              }`}
              title={isListening ? 'Click to stop listening' : 'Click to speak via Microphone'}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <input
              id="voice-chat-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t('typeMessage', 'Type or speak: "Go to warehouse operations", "Show deals under 500"...')}
              className="flex-1 px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all text-slate-800 placeholder-slate-400"
            />

            <button
              id="voice-send-btn"
              type="submit"
              disabled={!inputText.trim() || isThinking}
              className="px-4 py-3 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold rounded-2xl transition-colors flex items-center space-x-1.5 shadow-sm cursor-pointer"
            >
              <span>{t('send', 'Send')}</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
