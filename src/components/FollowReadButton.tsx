import { useEffect, useRef, useState } from 'react';
import { cancelSpeech } from '../lib/speech';
import { MicIcon, SpeakerIcon, StopIcon } from './Icons';

type Phase =
  | 'idle'
  | 'requesting'
  | 'recording'
  | 'preparing'
  | 'playing'
  | 'done'
  | 'error';

interface FollowReadButtonProps {
  word: string;
  speechSupported: boolean;
  onSpeakStandard: () => void;
}

function getRecorderMimeType(): string | undefined {
  if (typeof window === 'undefined' || typeof window.MediaRecorder === 'undefined') {
    return undefined;
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  if (typeof window.MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }
  return candidates.find((type) =>
    window.MediaRecorder.isTypeSupported(type),
  );
}

function canUseMicrophone(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.MediaRecorder !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia)
  );
}

export function FollowReadButton({
  word,
  speechSupported,
  onSpeakStandard,
}: FollowReadButtonProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [status, setStatus] = useState('');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const playbackRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const recordingSupported = canUseMicrophone();

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;

      const recorder = recorderRef.current;
      if (recorder && recorder.state !== 'inactive') {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        recorder.onerror = null;
        try {
          recorder.stop();
        } catch {
          // 录音器已经停止时忽略。
        }
      }
      recorderRef.current = null;

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      const audio = playbackRef.current;
      if (audio) {
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.src = '';
      }
      playbackRef.current = null;

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      chunksRef.current = [];
    };
  }, []);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const clearPlayback = () => {
    const audio = playbackRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.src = '';
    }
    playbackRef.current = null;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  const useSpeechFallback = (message: string) => {
    setPhase('error');
    setStatus(message);
    onSpeakStandard();
  };

  const finishPlayback = (audio: HTMLAudioElement) => {
    if (!mountedRef.current || playbackRef.current !== audio) return;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    playbackRef.current = null;

    setPhase('done');
    setStatus(
      speechSupported
        ? '回放结束。再听一遍标准音，比较一下重音和核心发音。'
        : '回放结束。当前浏览器不支持语音朗读，请对照音标再读一遍。',
    );
    onSpeakStandard();
  };

  const playUserRecording = (blob: Blob) => {
    if (!mountedRef.current) return;

    if (!blob.size) {
      useSpeechFallback('这次没有录到声音，已为你播放标准发音，请再试一次。');
      return;
    }

    try {
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;
      const audio = new Audio(url);
      audio.preload = 'auto';
      playbackRef.current = audio;
      setPhase('playing');
      setStatus('正在回放你的录音，随后播放标准发音。');

      audio.onended = () => finishPlayback(audio);
      audio.onerror = () => finishPlayback(audio);
      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch(() => finishPlayback(audio));
      }
    } catch {
      useSpeechFallback('无法回放录音，已为你播放标准发音。');
    }
  };

  const startRecording = async () => {
    clearPlayback();
    cancelSpeech();
    chunksRef.current = [];

    if (!recordingSupported) {
      setPhase('error');
      setStatus(
        speechSupported
          ? '当前浏览器不支持录音，已为你播放标准发音，请跟着读。'
          : '当前浏览器不支持录音和语音朗读，请对照音标自己读一遍。',
      );
      if (speechSupported) onSpeakStandard();
      return;
    }

    setPhase('requesting');
    setStatus('正在请求麦克风权限…');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      const mimeType = getRecorderMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onerror = () => {
        stopStream();
        if (!mountedRef.current) return;
        useSpeechFallback('录音出错了，已为你播放标准发音，请再试一次。');
      };

      recorder.onstop = () => {
        stopStream();
        if (!mountedRef.current) return;

        const type =
          recorder.mimeType || chunksRef.current[0]?.type || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type });
        chunksRef.current = [];
        playUserRecording(blob);
      };

      recorder.start();
      setPhase('recording');
      setStatus('正在录音。读完后再点一次按钮停止。');
    } catch {
      stopStream();
      if (!mountedRef.current) return;
      useSpeechFallback(
        speechSupported
          ? '麦克风不可用或未授权，已为你播放标准发音，请跟着读。'
          : '麦克风不可用或未授权，请对照音标自己读一遍。',
      );
    }
  };

  const stopRecording = () => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === 'inactive') return;
    setPhase('preparing');
    setStatus('录音结束，正在准备回放…');
    try {
      recorder.stop();
    } catch {
      stopStream();
      useSpeechFallback('录音没有正常结束，已为你播放标准发音。');
    }
  };

  const handleClick = () => {
    if (phase === 'requesting' || phase === 'preparing' || phase === 'playing') {
      return;
    }
    if (phase === 'recording') {
      stopRecording();
      return;
    }
    if (!recordingSupported) {
      setPhase('error');
      setStatus(
        speechSupported
          ? '当前浏览器不支持录音，已为你播放标准发音，请跟着读。'
          : '当前浏览器不支持录音和语音朗读，请对照音标自己读一遍。',
      );
      if (speechSupported) onSpeakStandard();
      return;
    }
    void startRecording();
  };

  const isBusy =
    phase === 'requesting' || phase === 'preparing' || phase === 'playing';
  const isRecording = phase === 'recording';

  let label = '跟读';
  let icon = <MicIcon size={18} />;

  if (!recordingSupported) {
    label = '听标准音';
    icon = <SpeakerIcon size={18} />;
  } else if (phase === 'requesting') {
    label = '等待授权…';
  } else if (phase === 'recording') {
    label = '停止录音';
    icon = <StopIcon size={18} />;
  } else if (phase === 'preparing') {
    label = '整理录音…';
    icon = <StopIcon size={18} />;
  } else if (phase === 'playing') {
    label = '回放中…';
    icon = <SpeakerIcon size={18} />;
  } else if (phase === 'done') {
    label = '再跟读一次';
  } else if (phase === 'error') {
    label = '再试一次';
  }

  const defaultStatus = !recordingSupported
    ? speechSupported
      ? '当前浏览器不支持录音。点击会播放标准音，请跟着读。'
      : '当前浏览器不支持录音和语音朗读，请对照音标自己读。'
    : '录下自己的跟读，再和标准音比较。';

  return (
    <div className="follow-read-control">
      <button
        type="button"
        className={`audio-button ${isRecording ? 'audio-button--recording' : ''}`}
        onClick={handleClick}
        disabled={isBusy}
        aria-pressed={isRecording}
        aria-label={`${label} ${word}`}
      >
        {icon}
        <span>{label}</span>
        {isRecording ? <span className="recording-dot" aria-hidden="true" /> : null}
      </button>
      <p className="follow-status" aria-live="polite">
        {status || defaultStatus}
      </p>
    </div>
  );
}
