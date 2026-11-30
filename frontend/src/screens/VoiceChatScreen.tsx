import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { speechService } from '../services/speechRecognition';
import { sendChatQuery } from '../services/api';
import { AudioPlayer } from '../components/AudioPlayer';
import { Message, ServiceAnalysis } from '../types';
import {
  Mic,
  Square,
  Send,
  Sparkles,
  ArrowRight,
  TrendingUp,
  FileCheck2,
  RefreshCw,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  Volume2
} from 'lucide-react';

export const VoiceChatScreen: React.FC = () => {
  const { language, t } = useLanguage();
  const { navigateTo, city, setCurrentAnalysis, addRecentAnalysis, showToast } = useApp();

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [latestAnalysis, setLatestAnalysis] = useState<ServiceAnalysis | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<any>(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Check if a prefilled query was passed from HomeScreen scenario click
  useEffect(() => {
    const prefilled = (window as any).__prefilledKanakkuQuery;
    if (prefilled) {
      delete (window as any).__prefilledKanakkuQuery;
      handleSendMessage(prefilled);
    } else {
      // Auto-start recording if user tapped the big mic from Home
      startSpeechRecognition();
    }

    return () => {
      speechService.stopListening();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startSpeechRecognition = () => {
    setIsRecording(true);
    setRecordingSeconds(0);
    timerRef.current = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);

    speechService.startListening(language, {
      onStart: () => {
        setIsRecording(true);
      },
      onResult: (transcript, isFinal) => {
        setInputText(transcript);
      },
      onError: (err) => {
        console.warn('Speech err:', err);
        showToast(err);
        stopSpeechRecognition();
      },
      onEnd: () => {
        stopSpeechRecognition();
      },
      onVolumeChange: (vol) => {
        setVolumeLevel(vol);
      },
    });
  };

  const stopSpeechRecognition = () => {
    speechService.stopListening();
    setIsRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleMicToggle = () => {
    if (isRecording) {
      stopSpeechRecognition();
    } else {
      startSpeechRecognition();
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const message = textToSend || inputText;
    if (!message.trim() || isLoading) return;

    if (isRecording) {
      stopSpeechRecognition();
    }

    // Append user message immediately
    const userMsg: Message = {
      id: `local_user_${Date.now()}`,
      conversation_id: conversationId || 'new',
      sender: 'user',
      content: message,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await sendChatQuery({
        conversation_id: conversationId || undefined,
        message,
        language,
        city,
      });

      setConversationId(response.conversation_id);
      setMessages((prev) => [...prev, response.assistant_message]);

      if (response.analysis) {
        setLatestAnalysis(response.analysis);
        setCurrentAnalysis(response.analysis);
        addRecentAnalysis(response.analysis);
      }
    } catch (e: any) {
      console.error('Chat error:', e);
      showToast('Error connecting to KANAKKU service. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 flex flex-col h-[calc(100vh-5rem)]">
      
      {/* Top Session Bar */}
      <div className="bg-white px-4 py-2.5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between shrink-0 mb-4">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-gray-800">
            KANAKKU Live Consultation ({city})
          </span>
        </div>
        <button
          onClick={() => {
            setMessages([]);
            setConversationId(null);
            setLatestAnalysis(null);
            startSpeechRecognition();
          }}
          className="text-xs font-semibold text-gray-500 hover:text-emerald-700 flex items-center space-x-1"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Query</span>
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
        {messages.length === 0 && (
          <div className="text-center py-12 px-4 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
              <Mic className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-800">
                {isRecording ? 'Listening to your speech...' : 'Describe what the technician told you'}
              </h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto mt-1">
                Say what needs fixing and how much is being charged. You can speak naturally in English, Tamil, Hindi, or Telugu.
              </p>
            </div>
          </div>
        )}

        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-brand-dark text-white rounded-br-none shadow-sm'
                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none shadow-sm'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>

                {/* If Assistant message, provide TTS Audio Playback button */}
                {!isUser && (
                  <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between">
                    <AudioPlayer textToSpeak={msg.content} label="Listen to Answer" />
                  </div>
                )}
              </div>
              <span className="text-[10px] text-gray-400 px-1">
                {isUser ? 'You' : 'KANAKKU'} • {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}

        {/* Thinking indicator */}
        {isLoading && (
          <div className="flex items-center space-x-2 bg-white border border-gray-100 p-3 rounded-2xl w-fit shadow-sm">
            <Sparkles className="w-4 h-4 text-brand-teal animate-spin" />
            <span className="text-xs font-semibold text-gray-600">
              Evaluating quotation against verified Indian benchmarks...
            </span>
          </div>
        )}

        {/* Latest Analysis Summary Card if produced */}
        {latestAnalysis && (
          <div className="bg-gradient-to-br from-white to-emerald-50/50 rounded-2xl border-2 border-emerald-300/80 p-5 shadow-lg space-y-4 my-2 animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white px-2.5 py-0.5 rounded-full">
                Audit Ready
              </span>
              <span className="text-xs text-gray-500 font-medium">
                {latestAnalysis.source_name}
              </span>
            </div>

            <div>
              <h4 className="text-base font-black text-gray-900">
                {latestAnalysis.problem_description}
              </h4>
              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
                <span className="font-bold text-gray-900 bg-white px-2.5 py-1 rounded-lg border border-gray-200">
                  Quote: ₹{latestAnalysis.quoted_amount.toLocaleString('en-IN')}
                </span>
                <span className="font-semibold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg">
                  Indicative: ₹{latestAnalysis.indicative_low.toLocaleString('en-IN')} – ₹{latestAnalysis.indicative_high.toLocaleString('en-IN')}
                </span>
                {latestAnalysis.price_classification === 'above_range' && (
                  <span className="font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                    +₹{latestAnalysis.price_difference.toLocaleString('en-IN')} Above Range
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs text-gray-700 leading-relaxed bg-white/80 p-3 rounded-xl border border-gray-100">
              {latestAnalysis.explanation}
            </p>

            <button
              onClick={() => {
                setCurrentAnalysis(latestAnalysis);
                navigateTo('analysis');
              }}
              className="w-full py-3 rounded-xl bg-brand-dark hover:bg-brand-slate text-emerald-400 font-bold text-xs flex items-center justify-center space-x-2 shadow-md transition-colors"
            >
              <span>View Full Repair Breakdown & Questions to Ask</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Voice Recording Waveform Bar (Active while listening) */}
      {isRecording && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-3 shrink-0 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center space-x-3">
            <span className="w-3 h-3 rounded-full bg-rose-600 animate-pulse" />
            <div>
              <span className="text-xs font-bold text-rose-900">
                Listening ({recordingSeconds}s)... Speak naturally
              </span>
              <p className="text-[11px] text-rose-700 line-clamp-1">
                {inputText || 'Listening for speech in your selected language...'}
              </p>
            </div>
          </div>
          <button
            onClick={stopSpeechRecognition}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center space-x-1"
          >
            <Square className="w-3.5 h-3.5 fill-white" />
            <span>Done</span>
          </button>
        </div>
      )}

      {/* Bottom Input Area */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-md p-2 flex items-center space-x-2 shrink-0">
        
        {/* Toggle Mic Button */}
        <button
          onClick={handleMicToggle}
          className={`p-3 rounded-xl transition-all ${
            isRecording
              ? 'bg-rose-600 text-white animate-pulse'
              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
          }`}
          title={isRecording ? 'Stop recording' : 'Speak using microphone'}
        >
          {isRecording ? <Square className="w-5 h-5 fill-white" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Text Input / Editable Transcript */}
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSendMessage();
          }}
          placeholder={isRecording ? 'Transcribing your speech in real-time...' : 'Type or edit transcription here...'}
          className="flex-1 text-xs sm:text-sm bg-transparent px-2 py-2 outline-none text-gray-800 placeholder-gray-400"
        />

        {/* Send Button */}
        <button
          onClick={() => handleSendMessage()}
          disabled={!inputText.trim() || isLoading}
          className={`p-3 rounded-xl transition-colors ${
            inputText.trim() && !isLoading
              ? 'bg-brand-dark hover:bg-brand-slate text-emerald-400'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
          title="Submit question"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
