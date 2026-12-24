import { useEffect, useState } from 'react';

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Reads text aloud with the device's own voice. `toggle` again to stop. */
export function useSpeech(text: string) {
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => {
    setSpeaking(false);
    return () => {
      if (canSpeak) speechSynthesis.cancel();
    };
  }, [text]);

  const toggle = () => {
    if (!canSpeak) return;
    speechSynthesis.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }
    const line = new SpeechSynthesisUtterance(text);
    line.lang = 'en';
    line.rate = 0.92;
    line.onend = () => setSpeaking(false);
    line.onerror = () => setSpeaking(false);
    setSpeaking(true);
    speechSynthesis.speak(line);
  };
  return { canSpeak, speaking, toggle };
}
