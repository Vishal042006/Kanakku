import { LanguageCode } from '../types';

class TextToSpeechService {
  private synth: SpeechSynthesis | null = null;
  private isSpeaking: boolean = false;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public isSupported(): boolean {
    return Boolean(this.synth);
  }

  public speak(
    text: string,
    lang: LanguageCode = 'en',
    onEnd?: () => void,
    onError?: (err: any) => void
  ) {
    if (!this.synth) {
      onError?.('Speech synthesis not supported in this browser.');
      return;
    }

    this.stop();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95; // slightly measured for clarity
    utterance.pitch = 1.0;

    // Map language to speech codes
    const langMap: Record<LanguageCode, string> = {
      en: 'en-IN',
      ta: 'ta-IN',
      hi: 'hi-IN',
      te: 'te-IN',
      kn: 'kn-IN',
      ml: 'ml-IN',
    };
    utterance.lang = langMap[lang] || 'en-IN';

    // Find closest available voice
    const voices = this.synth.getVoices();
    const matchedVoice = voices.find(
      (v) => v.lang === utterance.lang || v.lang.startsWith(utterance.lang.split('-')[0])
    );
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      this.isSpeaking = true;
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      onEnd?.();
    };

    utterance.onerror = (e) => {
      this.isSpeaking = false;
      onError?.(e);
    };

    this.synth.speak(utterance);
  }

  public stop() {
    if (this.synth) {
      this.synth.cancel();
      this.isSpeaking = false;
    }
  }

  public pause() {
    if (this.synth && this.isSpeaking) {
      this.synth.pause();
    }
  }

  public resume() {
    if (this.synth) {
      this.synth.resume();
    }
  }

  public getSpeakingState(): boolean {
    return this.isSpeaking;
  }
}

export const ttsService = new TextToSpeechService();
