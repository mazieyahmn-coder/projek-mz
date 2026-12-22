import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Loader2, Mic, MicOff, Send, Square, Trash2, X } from 'lucide-react';
import type { ChatMessage, ViewId } from '../data/types';
import { CardAudioButtons } from './AudioControls';
import { stopNarration } from '../utils/audioPlayer';
import { playChimeSound, playClickSound } from '../utils/sfx';

interface AskDrawerProps {
  isOpen: boolean;
  initialPrompt: string;
  currentView: ViewId;
  onClose: () => void;
  onClearInitialPrompt: () => void;
  onNavigate: (view: ViewId, sectionId?: string) => void;
}

const STORAGE_CHAT = 'bahasa_diraja_chat_history';

const SUGGESTIONS = [
  'Tolong buka bab 2',
  'Apa beza beta dengan patik?',
  'Bawa saya ke bahagian akhiran -nda',
  'Jom buat kuiz Bahasa Diraja',
];

const WELCOME_MSG: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Assalamualaikum dan selamat datang ke Ruang Bertanya. Anda boleh bertanya tanpa had tentang buku Bahasa Diraja, atau menyuruh saya membuka mana-mana bab — contohnya “buka bab 2” — dan saya akan terus membukakannya untuk anda.',
  timestamp: Date.now(),
};

interface QuickNavResult {
  view: ViewId;
  sectionId?: string;
  label: string;
  reply: string;
}

/**
 * Instant 0ms local router strictly for clear navigation commands (e.g. "buka bab 2", "jom buat kuiz")
 * so users never wait on a network round-trip just to jump between chapters.
 */
function matchDirectNavigation(raw: string): QuickNavResult | null {
  const text = raw.trim().toLowerCase();
  // Skip if it looks like an open-ended question asking "apa", "mengapa", "kenapa", "beza", "bagaimana", "?"
  if (
    text.includes('?') ||
    /\b(apa|apakah|mengapa|kenapa|bagaimana|macam mana|beza|perbezaan|jelaskan|huraikan|maksud|contoh)\b/.test(
      text
    )
  ) {
    return null;
  }

  const isNavVerb =
    /\b(buka|bukakan|pergi|bawa|tunjuk|tunjukkan|lihat|jom|mula|masuk|lompat|nak|mahu|pindah|ke)\b/.test(
      text
    );
  const wordCount = text.split(/\s+/).length;
  if (!isNavVerb && wordCount > 3) return null;

  // Specific chapter numbers (digit or Malay word)
  const chapterMap: Array<{ pattern: RegExp; view: ViewId; label: string; reply: string }> = [
    {
      pattern: /\b(bab\s*1|bab\s*satu)\b/,
      view: 'bab-1',
      label: 'Bab 1: Pengenalan Bahasa Diraja',
      reply:
        'Baik, saya terus membuka Bab 1: Pengenalan Bahasa Diraja. Anda boleh menekan Baca atau Terangkan pada setiap petak.',
    },
    {
      pattern: /\b(bab\s*2|bab\s*dua)\b/,
      view: 'bab-2',
      label: 'Bab 2: Ciri-ciri Khusus',
      reply:
        'Baik, saya terus membuka Bab 2: Ciri-ciri Khusus. Bab ini menghuraikan rutin bahasa, penambah per-, akhiran -nda/-anda, pengulangan serta pemulukan dan pendinaan.',
    },
    {
      pattern: /\b(bab\s*3|bab\s*tiga)\b/,
      view: 'bab-3',
      label: 'Bab 3: Sebutan Diri',
      reply:
        'Baik, saya terus membuka Bab 3: Sebutan Diri. Lihat rajah interaktif gerak rujukan dan Jadual I ganti nama diri di sini.',
    },
    {
      pattern: /\b(bab\s*4|bab\s*empat)\b/,
      view: 'bab-4',
      label: 'Bab 4: Fungsi Komunikasi',
      reply:
        'Baik, saya terus membuka Bab 4: Fungsi Komunikasi Bahasa Diraja yang merangkumi sebelas fungsi komunikasi istana.',
    },
    {
      pattern: /\b(bab\s*5|bab\s*lima)\b/,
      view: 'bab-5',
      label: 'Bab 5: Kesimpulan',
      reply:
        'Baik, saya terus membuka Bab 5: Kesimpulan tentang warisan klasik, pengikisan kosa kata lama, serta gelaran rasmi diraja Malaysia.',
    },
  ];

  // Specific sub-sections
  if (/\b(-nda|anda|akhiran)\b/.test(text)) {
    return {
      view: 'bab-2',
      sectionId: 'bab-2-2.3.2',
      label: 'Bab 2 · 2.3.1.2 Akhiran -nda dan -anda',
      reply: 'Baik, saya terus membawa anda ke bahagian akhiran hormatan -nda dan -anda dalam Bab 2.',
    };
  }
  if (/\b(pemulukan|pendinaan)\b/.test(text)) {
    return {
      view: 'bab-2',
      sectionId: 'bab-2-2.5',
      label: 'Bab 2 · 2.5 Pemulukan dan Pendinaan',
      reply: 'Baik, saya terus membawa anda ke bahagian pemulukan dan pendinaan dalam Bab 2.',
    };
  }
  if (/\b(jadual\s*i|jadual\s*satu|ganti nama)\b/.test(text)) {
    return {
      view: 'bab-3',
      sectionId: 'bab-3-3.3-jadual',
      label: 'Bab 3 · Jadual I Ganti Nama Diri',
      reply: 'Baik, saya terus membuka Jadual I ganti nama diri bahasa diraja dalam Bab 3.',
    };
  }

  for (const c of chapterMap) {
    if (c.pattern.test(text)) {
      return { view: c.view, label: c.label, reply: c.reply };
    }
  }

  if (/\b(kuiz|soalan|ujian|latihan)\b/.test(text)) {
    return {
      view: 'kuiz',
      label: 'Kuiz Interaktif',
      reply: 'Baik, saya terus membuka halaman Kuiz Interaktif. Anda boleh memilih Semua Bab atau satu bab tertentu.',
    };
  }
  if (/\b(glosari|lampiran|kamus|kosa kata)\b/.test(text)) {
    return {
      view: 'glosari',
      label: 'Glosari & Lampiran I',
      reply: 'Baik, saya terus membuka Glosari & Lampiran I. Anda boleh mencari perkataan dan mendengar sebutannya.',
    };
  }
  if (/\b(muka depan|utama|home|laman utama|halaman utama)\b/.test(text)) {
    return {
      view: 'home',
      label: 'Muka Depan',
      reply: 'Baik, saya membawa anda kembali ke Muka Depan buku Bahasa Diraja.',
    };
  }

  return null;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

const MAX_RECORD_MS = 30_000;
const MIN_AUDIO_BYTES = 400;

function getMicrophoneErrorMessage(err: unknown): string {
  const name =
    err && typeof err === 'object' && 'name' in err
      ? String((err as { name?: unknown }).name)
      : '';
  switch (name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
      return 'Akses mikrofon disekat. Sila klik ikon kunci atau mikrofon di bar alamat pelayar, pilih Benarkan (Allow) untuk mikrofon, kemudian cuba lagi.';
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return 'Tiada mikrofon dikesan pada peranti anda. Sila sambungkan mikrofon atau taip soalan anda.';
    case 'NotReadableError':
    case 'TrackStartError':
      return 'Mikrofon sedang digunakan oleh aplikasi lain. Sila tutup aplikasi tersebut dan cuba lagi.';
    case 'SecurityError':
      return 'Akses mikrofon memerlukan sambungan selamat (HTTPS) atau kebenaran pelayar. Sila benarkan akses mikrofon dan cuba semula.';
    default:
      return 'Mikrofon tidak dapat diakses pada pelayar ini. Sila pastikan kebenaran mikrofon diaktifkan atau taip soalan anda.';
  }
}

function getSpeechErrorMessage(code?: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Akses mikrofon disekat oleh pelayar. Sila benarkan mikrofon di bar alamat dan cuba semula.';
    case 'no-speech':
      return 'Tiada suara dikesan. Sila bercakap lebih jelas dan dekat dengan mikrofon.';
    case 'audio-capture':
      return 'Tiada mikrofon dikesan atau mikrofon gagal merakam.';
    case 'network':
      return 'Sambungan pengecaman suara terganggu. Sila cuba lagi atau taip soalan anda.';
    default:
      return 'Suara tidak dapat dikesan. Sila cuba lagi atau taip soalan anda.';
  }
}

function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (commaIdx >= 0) {
        resolve(result.slice(commaIdx + 1));
      } else if (result) {
        resolve(result);
      } else {
        reject(new Error('Gagal membaca data audio.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca data audio.'));
    reader.readAsDataURL(blob);
  });
}

export const AskDrawer: React.FC<AskDrawerProps> = ({
  isOpen,
  initialPrompt,
  currentView,
  onClose,
  onClearInitialPrompt,
  onNavigate,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_CHAT);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (m): m is ChatMessage =>
              typeof m === 'object' &&
              m !== null &&
              typeof (m as ChatMessage).id === 'string' &&
              ((m as ChatMessage).role === 'user' || (m as ChatMessage).role === 'assistant') &&
              typeof (m as ChatMessage).text === 'string'
          );
          if (valid.length > 0) return valid;
        }
      }
    } catch {
      // ignore storage errors
    }
    return [WELCOME_MSG];
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordTimeoutRef = useRef<number | null>(null);
  const transcribeAbortRef = useRef<AbortController | null>(null);
  const cancelledRecordingRef = useRef(false);
  const isMountedRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const sendMessageRef = useRef<(text: string) => void>(() => {});

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CHAT, JSON.stringify(messages));
    } catch {
      // ignore quota errors
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => textareaRef.current?.focus(), 60);
    }
  }, [isOpen]);

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  };

  useEffect(() => {
    autoResize();
  }, [input]);

  const stopRequest = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setLoading(false);
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;
    if (loading) {
      stopRequest();
    }

    playClickSound();
    setError(null);
    setInput('');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: Date.now(),
    };

    // 1. Instant 0ms path for direct chapter/section navigation commands
    const direct = matchDirectNavigation(trimmed);
    if (direct) {
      const quickReply: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: direct.reply,
        navTarget: direct.view,
        navSectionId: direct.sectionId,
        navLabel: direct.label,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, userMsg, quickReply]);
      playChimeSound();
      onNavigate(direct.view, direct.sectionId);
      return;
    }

    // 2. Fast server Q&A path (gemini-3.5-flash-lite + thinking_level: minimal)
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort('timeout'), 18000);

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          currentView,
          history: nextHistory.slice(-14).map((m) => ({ role: m.role, text: m.text })),
        }),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => ({}))) as {
        jawapan?: string;
        navTarget?: ViewId;
        navSectionId?: string;
        navLabel?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || 'Maaf, berlaku masalah semasa menghubungi guru.');
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.jawapan || 'Baik, saya sedia membantu.',
        navTarget: data.navTarget,
        navSectionId: data.navSectionId,
        navLabel: data.navLabel,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (data.navTarget) {
        playChimeSound();
        onNavigate(data.navTarget, data.navSectionId);
      }
    } catch (err: unknown) {
      if (controller.signal.aborted) {
        if (controller.signal.reason === 'timeout') {
          setError('Sambungan agak perlahan buat masa ini. Sila cuba hantar semula.');
        }
      } else {
        const msg = err instanceof Error ? err.message : 'Gagal menghantar soalan.';
        setError(msg);
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setLoading(false);
    }
  };
  sendMessageRef.current = sendMessage;

  useEffect(() => {
    if (isOpen && initialPrompt) {
      sendMessage(initialPrompt);
      onClearInitialPrompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialPrompt]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, loading]);

  const handleResetChat = () => {
    playClickSound();
    stopRequest();
    setMessages([WELCOME_MSG]);
    setError(null);
    try {
      window.localStorage.removeItem(STORAGE_CHAT);
    } catch {
      // ignore
    }
  };

  const clearRecordTimer = () => {
    if (recordTimeoutRef.current !== null) {
      window.clearTimeout(recordTimeoutRef.current);
      recordTimeoutRef.current = null;
    }
  };

  const releaseMediaStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      mediaStreamRef.current = null;
    }
  };

  const cleanupVoiceResources = (resetState: boolean) => {
    cancelledRecordingRef.current = true;
    clearRecordTimer();

    if (mediaRecorderRef.current) {
      const rec = mediaRecorderRef.current;
      mediaRecorderRef.current = null;
      if (rec.state !== 'inactive') {
        try {
          rec.stop();
        } catch {
          // ignore
        }
      }
    }
    recordedChunksRef.current = [];
    releaseMediaStream();

    if (recognitionRef.current) {
      const recog = recognitionRef.current;
      recognitionRef.current = null;
      try {
        recog.stop();
      } catch {
        // ignore
      }
    }

    if (transcribeAbortRef.current) {
      transcribeAbortRef.current.abort();
      transcribeAbortRef.current = null;
    }

    if (resetState && isMountedRef.current) {
      setListening(false);
      setTranscribing(false);
    }
  };

  const startSpeechRecognitionFallback = () => {
    const SpeechCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
        .webkitSpeechRecognition;

    if (!SpeechCtor) {
      setError('Pelayar anda tidak menyokong input mikrofon suara. Sila taip soalan anda.');
      return false;
    }

    const recognition = new SpeechCtor();
    recognition.lang = 'ms-MY';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim() || '';
      if (transcript && isMountedRef.current) {
        setInput(transcript);
        sendMessageRef.current(transcript);
      }
    };
    recognition.onerror = (event) => {
      recognitionRef.current = null;
      if (!isMountedRef.current || cancelledRecordingRef.current) return;
      setListening(false);
      setError(getSpeechErrorMessage(event?.error));
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      if (isMountedRef.current) {
        setListening(false);
      }
    };

    recognitionRef.current = recognition;
    setListening(true);
    setError(null);
    try {
      recognition.start();
      return true;
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setError('Mikrofon tidak dapat dimulakan pada pelayar ini. Sila taip soalan anda.');
      return false;
    }
  };

  const transcribeAudioBlob = async (blob: Blob) => {
    if (!isMountedRef.current || cancelledRecordingRef.current) return;

    setTranscribing(true);
    setError(null);

    const controller = new AbortController();
    transcribeAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort('timeout'), 25000);

    try {
      const audioBase64 = await blobToBase64(blob);
      if (controller.signal.aborted || !isMountedRef.current || cancelledRecordingRef.current) {
        return;
      }

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType: blob.type || 'audio/webm',
        }),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => ({}))) as {
        text?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || 'Gagal menukar rakaman suara kepada teks.');
      }

      const text = (data.text || '').trim();
      if (text) {
        setInput(text);
        sendMessageRef.current(text);
      } else {
        setError('Tiada suara yang jelas dikesan. Sila cuba bercakap lebih dekat atau taip soalan anda.');
      }
    } catch (err: unknown) {
      if (controller.signal.aborted) {
        if (controller.signal.reason === 'timeout' && isMountedRef.current) {
          setError('Penukaran suara mengambil masa terlalu lama. Sila cuba lagi atau taip soalan anda.');
        }
      } else if (isMountedRef.current) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Maaf, rakaman suara tidak dapat ditukar kepada teks. Sila cuba lagi.';
        setError(msg);
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (transcribeAbortRef.current === controller) {
        transcribeAbortRef.current = null;
      }
      if (isMountedRef.current) {
        setTranscribing(false);
      }
    }
  };

  const toggleVoiceInput = async () => {
    playClickSound();
    if (transcribing) return;

    // Stop active recording (MediaRecorder triggers transcribe in onstop)
    if (listening) {
      clearRecordTimer();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          releaseMediaStream();
          mediaRecorderRef.current = null;
          setListening(false);
        }
        return;
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      releaseMediaStream();
      setListening(false);
      return;
    }

    // Stop narration playback so the microphone never records app speech
    stopNarration();
    setError(null);
    cancelledRecordingRef.current = false;

    // Request real microphone access first (works reliably across desktop, mobile & iframes)
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      const started = startSpeechRecognitionFallback();
      if (!started) {
        setError('Pelayar ini tidak menyokong akses mikrofon secara langsung. Sila taip soalan anda.');
      }
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err: unknown) {
      if (isMountedRef.current && !cancelledRecordingRef.current) {
        setError(getMicrophoneErrorMessage(err));
      }
      return;
    }

    // Drawer closed or unmounted while permission prompt was open
    if (!isMountedRef.current || cancelledRecordingRef.current) {
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      return;
    }

    // If MediaRecorder is unavailable, release the probe stream and use SpeechRecognition fallback
    if (typeof MediaRecorder === 'undefined') {
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      startSpeechRecognitionFallback();
      return;
    }

    mediaStreamRef.current = stream;
    recordedChunksRef.current = [];
    const preferredMime = pickSupportedAudioMime();

    let recorder: MediaRecorder;
    try {
      recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
    } catch {
      releaseMediaStream();
      startSpeechRecognitionFallback();
      return;
    }

    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data && event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
      }
    };

    recorder.onerror = () => {
      clearRecordTimer();
      releaseMediaStream();
      mediaRecorderRef.current = null;
      recordedChunksRef.current = [];
      if (isMountedRef.current && !cancelledRecordingRef.current) {
        setListening(false);
        setError('Rakaman mikrofon terganggu. Sila cuba lagi atau taip soalan anda.');
      }
    };

    recorder.onstop = () => {
      clearRecordTimer();
      releaseMediaStream();
      mediaRecorderRef.current = null;
      const chunks = recordedChunksRef.current;
      recordedChunksRef.current = [];

      if (!isMountedRef.current || cancelledRecordingRef.current) {
        return;
      }

      setListening(false);
      const finalMime = recorder.mimeType || preferredMime || 'audio/webm';
      const blob = new Blob(chunks, { type: finalMime });
      if (blob.size < MIN_AUDIO_BYTES) {
        setError('Rakaman terlalu pendek atau tiada suara dikesan. Sila tekan mikrofon dan bercakap dengan jelas.');
        return;
      }

      void transcribeAudioBlob(blob);
    };

    mediaRecorderRef.current = recorder;
    try {
      recorder.start(250);
      setListening(true);
      recordTimeoutRef.current = window.setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          try {
            mediaRecorderRef.current.stop();
          } catch {
            // ignore
          }
        }
      }, MAX_RECORD_MS);
    } catch {
      mediaRecorderRef.current = null;
      releaseMediaStream();
      setListening(false);
      startSpeechRecognitionFallback();
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cleanupVoiceResources(false);
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isOpen) {
      cleanupVoiceResources(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Tutup Ruang Bertanya"
        onClick={() => {
          playClickSound();
          onClose();
        }}
        className="absolute inset-0 bg-[#1E1916]/35 backdrop-blur-[2px]"
      />

      {/* Drawer Panel */}
      <aside className="relative w-full max-w-md bg-[#F9F6EE] border-l border-[#DFD6C4] h-full flex flex-col shadow-2xl">
        <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#DFD6C4] bg-white">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-semibold text-[#1E1916]">Ruang Bertanya</h2>
            <p className="text-xs text-[#6B5F52]">
              Tanya tanpa had atau sebut “buka bab 2”
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {messages.length > 1 && (
              <button
                type="button"
                onClick={handleResetChat}
                className="p-2 rounded-md text-[#6B5F52] hover:text-[#6A1B29] hover:bg-[#F2ECE0] transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center"
                title="Mulakan perbualan baharu"
                aria-label="Padam sejarah perbualan"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onClose();
              }}
              className="p-2 rounded-md text-[#5C5248] hover:text-[#1E1916] hover:bg-[#F2ECE0] transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed space-y-3 whitespace-pre-wrap break-words ${
                  msg.role === 'user'
                    ? 'bg-[#6A1B29] text-white'
                    : 'bg-white border border-[#DFD6C4] text-[#1E1916]'
                }`}
              >
                <p>{msg.text}</p>

                {msg.role === 'assistant' && msg.navTarget && (
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      onNavigate(msg.navTarget!, msg.navSectionId);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#6A1B29] bg-[#FBF6F1] border border-[#E2D4C0] rounded-md hover:border-[#A87B22] transition-colors"
                  >
                    <span>Telah dibuka: {msg.navLabel || msg.navTarget}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {msg.role === 'assistant' && (
                  <div className="pt-1 border-t border-[#EFE8DA]">
                    <CardAudioButtons
                      id={`chat-${msg.id}`}
                      readText={msg.text}
                      readLabel="Dengar Jawapan"
                      compact
                    />
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2.5 text-xs text-[#6B5F52] bg-white border border-[#DFD6C4] rounded-xl px-4 py-2.5 w-fit">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A87B22]" />
              <span>Sedang menjawab...</span>
              <button
                type="button"
                onClick={stopRequest}
                className="ml-1 inline-flex items-center gap-1 text-[#6A1B29] font-medium hover:underline"
              >
                <Square className="w-3 h-3" />
                <span>Henti</span>
              </button>
            </div>
          )}

          {error && (
            <div className="text-xs text-[#8C1D2E] bg-[#FDF2F3] border border-[#F2C9CF] rounded-lg px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div ref={listEndRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 2 && (
          <div className="px-5 pb-3 flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => sendMessage(s)}
                className="px-2.5 py-1.5 text-xs text-[#4A4138] bg-white border border-[#DFD6C4] rounded-md hover:border-[#A87B22] hover:text-[#6A1B29] transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input Form — Unlimited length multi-line textarea */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="px-4 py-3 bg-white border-t border-[#DFD6C4] flex items-end gap-2"
        >
          <button
            type="button"
            onClick={() => void toggleVoiceInput()}
            disabled={transcribing}
            className={`p-2.5 rounded-lg border transition-colors shrink-0 min-h-[42px] min-w-[42px] flex items-center justify-center disabled:opacity-60 ${
              listening
                ? 'bg-[#6A1B29] text-white border-[#6A1B29] ring-2 ring-[#6A1B29]/25'
                : transcribing
                  ? 'bg-[#F2ECE0] text-[#6A1B29] border-[#A87B22]'
                  : 'bg-[#F6F1E6] text-[#5C5248] border-[#DFD6C4] hover:border-[#A87B22] hover:text-[#1E1916]'
            }`}
            title={
              transcribing
                ? 'Menukar suara kepada teks...'
                : listening
                  ? 'Hentikan rakaman dan hantar'
                  : 'Cakap dalam Bahasa Melayu'
            }
            aria-label={
              transcribing
                ? 'Menukar suara kepada teks'
                : listening
                  ? 'Hentikan rakaman dan hantar'
                  : 'Gunakan mikrofon Bahasa Melayu'
            }
          >
            {transcribing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : listening ? (
              <MicOff className="w-4 h-4" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            placeholder={
              transcribing
                ? 'Menukar suara kepada teks...'
                : listening
                  ? 'Sedang merakam... Klik mikrofon untuk hantar'
                  : 'Tanya seberapa panjang pun atau “buka bab 2”...'
            }
            className="flex-1 px-3.5 py-2.5 text-sm bg-[#FAF7F0] border border-[#DFD6C4] rounded-lg focus:outline-none focus:border-[#6A1B29] resize-none min-h-[42px] max-h-[132px] leading-snug"
          />

          <button
            type="submit"
            disabled={!input.trim()}
            className="p-2.5 bg-[#6A1B29] text-white rounded-lg hover:bg-[#51131E] disabled:opacity-45 transition-colors shrink-0 min-h-[42px] min-w-[42px] flex items-center justify-center"
            aria-label="Hantar soalan"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </aside>
    </div>
  );
};
