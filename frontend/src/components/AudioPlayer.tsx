import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Play, Pause, RotateCcw } from 'lucide-react';
import { ttsService } from '../services/speechSynthesis';
import { useLanguage } from '../context/LanguageContext';

interface AudioPlayerProps {
  textToSpeak: string;
  label?: string;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ textToSpeak, label = 'Listen to Explanation' }) => {
  const { language } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    return () => {
      ttsService.stop();
    };
  }, []);

  const handlePlayToggle = () => {
    if (isPlaying) {
      ttsService.stop();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      ttsService.speak(
        textToSpeak,
        language,
        () => setIsPlaying(false),
        () => setIsPlaying(false)
      );
    }
  };

  const handleReplay = () => {
    ttsService.stop();
    setIsPlaying(true);
    ttsService.speak(
      textToSpeak,
      language,
      () => setIsPlaying(false),
      () => setIsPlaying(false)
    );
  };

  return (
    <div className="inline-flex items-center space-x-2 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-emerald-900 px-3 py-1.5 rounded-full text-xs transition-colors shadow-sm">
      <button
        onClick={handlePlayToggle}
        className="flex items-center space-x-1.5 font-semibold focus:outline-none"
        aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
      >
        {isPlaying ? (
          <>
            <Pause className="w-3.5 h-3.5 text-emerald-700 fill-emerald-700" />
            <span>Pause Voice</span>
          </>
        ) : (
          <>
            <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
            <span>{label}</span>
          </>
        )}
      </button>

      {isPlaying && (
        <button
          onClick={handleReplay}
          className="text-emerald-700 hover:text-emerald-900 border-l border-emerald-300 pl-2 ml-1"
          title="Replay from start"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};
