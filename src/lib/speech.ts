/**
 * 轻量的 speechSynthesis 封装：
 * - 优先英式英语，其次美式英语；
 * - 每次朗读前 cancel，避免连续点击排队；
 * - 不支持时返回 false，由界面负责降级提示。
 */
export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function'
  );
}

// 浏览器异步加载语音列表，提前触发一次，让首次自动朗读也能挑到合适的英式音色。
function warmUpVoices(): void {
  if (
    !isSpeechSupported() ||
    typeof window.speechSynthesis.addEventListener !== 'function'
  ) {
    return;
  }
  try {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      window.speechSynthesis.getVoices();
    });
  } catch {
    // 预加载失败不影响后续朗读时的降级流程。
  }
}

warmUpVoices();

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const language = voice.lang.toLowerCase();
  const name = voice.name.toLowerCase();
  let score = 0;

  if (language === 'en-gb') score += 30;
  else if (language.startsWith('en-gb')) score += 26;
  else if (language === 'en-us') score += 20;
  else if (language.startsWith('en-us')) score += 16;
  else if (language.startsWith('en')) score += 8;
  else return -1;

  if (/google uk english|daniel|serena|kate|arthur|sonia|libby/.test(name)) {
    score += 8;
  }
  if (/google us english|samantha|alex|ava|allison|jenny|guy|aria/.test(name)) {
    score += 4;
  }
  if (voice.localService) score += 2;

  return score;
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  return (
    voices
      .map((voice) => ({ voice, score: scoreVoice(voice) }))
      .filter((item) => item.score >= 0)
      .sort((a, b) => b.score - a.score)[0]?.voice ?? null
  );
}

// macOS 等系统的语音引擎会把单个大写字母 I 读成 "capital I"（大写字母 I 的读法），
// 朗读前换成同音词 eye，确保读出来是 /aɪ/。
function toSpeechText(text: string): string {
  return text === 'I' ? 'eye' : text;
}

export function speakWord(
  text: string,
  rate = 1,
  done?: (ok: boolean) => void,
): boolean {
  if (!isSpeechSupported()) return false;

  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new window.SpeechSynthesisUtterance(toSpeechText(text));
    const voice = pickEnglishVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? 'en-GB';
    utterance.rate = rate;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.onend = () => done?.(true);
    utterance.onerror = () => done?.(false);
    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function cancelSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // 某些浏览器在语音引擎未就绪时会抛错，静默降级即可。
  }
}
