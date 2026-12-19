import { useCallback, useEffect, useRef, useState } from 'react';
import { cancelSpeech, speakWord, isSpeechSupported } from '../lib/speech';

export function useReading() {
  const [playing, setPlaying] = useState('');
  const [error, setError] = useState(false);
  const token = useRef(0);
  const timer = useRef<number>();
  const stop = useCallback(() => {
    token.current++;
    clearTimeout(timer.current);
    cancelSpeech();
    setPlaying('');
  }, []);
  useEffect(() => stop, [stop]);
  const play = useCallback(
    (words: string[], rate = 1) => {
      stop();
      setError(false);
      const id = token.current;
      function read(index: number) {
        if (id !== token.current) return;
        if (index === words.length) {
          setPlaying('');
          return;
        }
        setPlaying(words[index]);
        const failed = () => {
          if (id === token.current) {
            stop();
            setError(true);
          }
        };
        timer.current = window.setTimeout(failed, 9000);
        if (
          !speakWord(words[index], rate, (ok) => {
            if (id !== token.current) return;
            clearTimeout(timer.current);
            if (!ok) {
              failed();
              return;
            }
            timer.current = window.setTimeout(() => read(index + 1), 240);
          })
        )
          failed();
      }
      read(0);
    },
    [stop],
  );
  return { playing, stop, play, error, supported: isSpeechSupported() };
}
