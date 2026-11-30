import React, { useEffect, useState } from 'react';
import { Mic, MicOff, Square } from 'lucide-react';

interface MicButtonProps {
  isRecording: boolean;
  onToggle: () => void;
  volumeLevel?: number; // 0 to 100
  label?: string;
}

export const MicButton: React.FC<MicButtonProps> = ({
  isRecording,
  onToggle,
  volumeLevel = 0,
  label = 'Tap to Speak'
}) => {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    let interval: any = null;
    if (isRecording) {
      setSeconds(0);
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const formatTimer = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      {/* Outer Glow / Ripple Container */}
      <div className="relative flex items-center justify-center">
        {/* Animated Ripple Circles when recording */}
        {isRecording && (
          <>
            <div
              className="absolute w-44 h-44 rounded-full bg-emerald-500/20 animate-ping opacity-75 pointer-events-none"
              style={{ animationDuration: '2s' }}
            />
            <div
              className="absolute w-36 h-36 rounded-full bg-teal-500/30 animate-pulse pointer-events-none"
              style={{ transform: `scale(${1 + volumeLevel / 200})` }}
            />
          </>
        )}

        {/* Central Dominant Mic Button */}
        <button
          onClick={onToggle}
          aria-label={isRecording ? 'Stop recording' : 'Start speaking'}
          className={`relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center text-white shadow-2xl transition-all duration-300 transform active:scale-95 ${
            isRecording
              ? 'bg-gradient-to-tr from-rose-600 to-red-500 ring-8 ring-rose-400/30 shadow-red-500/40'
              : 'bg-gradient-to-tr from-brand-dark via-brand-navy to-emerald-600 hover:from-brand-slate hover:to-emerald-500 ring-4 ring-emerald-500/20 shadow-emerald-500/20'
          }`}
        >
          {isRecording ? (
            <Square className="w-10 h-10 text-white fill-white animate-pulse" />
          ) : (
            <Mic className="w-12 h-12 text-white stroke-[2.2]" />
          )}
        </button>
      </div>

      {/* Recording State & Timer Display */}
      <div className="text-center">
        {isRecording ? (
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 bg-red-50 text-rose-700 px-3 py-1 rounded-full text-xs font-semibold border border-rose-200">
              <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
              <span>Listening ({formatTimer(seconds)})</span>
            </div>
            <p className="text-xs text-gray-400">Speak naturally in your preferred language</p>
          </div>
        ) : (
          <div className="space-y-1">
            <span className="text-sm font-bold text-gray-800 tracking-wide uppercase">
              {label}
            </span>
            <p className="text-xs text-gray-400">Tap to start voice consultation</p>
          </div>
        )}
      </div>
    </div>
  );
};
