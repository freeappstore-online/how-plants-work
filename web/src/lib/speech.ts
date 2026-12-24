import { useEffect, useRef, useState } from 'react';

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
/** Safari can drop a line, and never report its end, once nothing else holds on to it. */
let current: SpeechSynthesisUtterance | null = null;

/** Reads text aloud with the device's own voice. `toggle` again to stop. */
export function useSpeech(text: string) {
  const [speaking, setSpeaking] = useState(false);
  const mine = useRef<SpeechSynthesisUtterance | null>(null);

  const stop = () => {
    // Leave a line that another button started alone.
    if (mine.current && mine.current === current) {
      current = null;
      speechSynthesis.cancel();
    }
    mine.current = null;
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: new words make the old reading out of date.
  useEffect(() => {
    setSpeaking(false);
    return stop;
  }, [text]);

  const toggle = () => {
    if (!canSpeak) return;
    if (speaking) {
      stop();
      setSpeaking(false);
      return;
    }
    if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance(text);
    line.lang = 'en';
    line.rate = 0.92;
    const ended = () => {
      if (current === line) current = null;
      if (mine.current === line) setSpeaking(false);
    };
    line.onend = ended;
    line.onerror = ended;
    current = line;
    mine.current = line;
    setSpeaking(true);
    speechSynthesis.speak(line);
  };
  return { canSpeak, speaking, toggle };
}
