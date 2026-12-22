import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, MessageCircleQuestion, Pause, Play, RotateCcw, Square, Volume2, VolumeX, X } from 'lucide-react';
import { BOOK_METADATA, CHAPTERS } from './data/bookContent';
import type { ViewId } from './data/types';
import { RoyalBackground } from './components/RoyalBackground';
import { HomeView } from './components/HomeView';
import { ChapterView } from './components/ChapterView';
import { GlossaryView } from './components/GlossaryView';
import { QuizView } from './components/QuizView';
import { AskDrawer } from './components/AskDrawer';
import { useAudioState } from './components/AudioControls';
import {
  getPlaybackRate,
  getVoiceOption,
  isDeviceFallbackEnabled,
  pauseNarration,
  replayNarration,
  resumeNarration,
  setDeviceFallbackEnabled,
  setPlaybackRate,
  setVoiceOption,
  stopNarration,
  type VoiceOption,
} from './utils/audioPlayer';
import { isSfxEnabled, playChimeSound, playClickSound, setSfxEnabled } from './utils/sfx';

const STORAGE_COMPLETED = 'bahasa_diraja_completed_chapters';
const STORAGE_BEST_QUIZ = 'bahasa_diraja_best_quiz';

export default function App() {
  const [view, setView] = useState<ViewId>('home');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [askOpen, setAskOpen] = useState(false);
  const [askInitialPrompt, setAskInitialPrompt] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Audio & SFX preferences
  const [sfxOn, setSfxOn] = useState<boolean>(() => isSfxEnabled());
  const [fallbackOn, setFallbackOn] = useState<boolean>(() => isDeviceFallbackEnabled());
  const [voice, setVoice] = useState<VoiceOption>(() => getVoiceOption());
  const [rate, setRate] = useState<number>(() => getPlaybackRate());
  const audioState = useAudioState();

  const toastTimerRef = useRef<number | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  // Persistent local study progress (validated against corrupted storage values)
  const [completedChapters, setCompletedChapters] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_COMPLETED);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === 'string')
        : [];
    } catch {
      return [];
    }
  });

  const [bestQuizScore, setBestQuizScore] = useState<number | null>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_BEST_QUIZ);
      if (raw === null || raw.trim() === '') return null;
      const num = Number(raw);
      return Number.isFinite(num) && num >= 0 && num <= 100 ? num : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  const handleNavigate = useCallback(
    (nextView: ViewId, sectionId?: string) => {
      setView(nextView);
      setMobileMenuOpen(false);

      const labelMap: Record<ViewId, string> = {
        home: 'Muka Depan',
        'bab-1': 'Bab 1: Pengenalan Bahasa Diraja',
        'bab-2': 'Bab 2: Ciri-ciri Khusus',
        'bab-3': 'Bab 3: Sebutan Diri',
        'bab-4': 'Bab 4: Fungsi Komunikasi',
        'bab-5': 'Bab 5: Kesimpulan',
        glosari: 'Glosari & Lampiran I',
        kuiz: 'Kuiz Interaktif',
      };

      if (nextView !== view) {
        playChimeSound();
      }

      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);

      if (sectionId) {
        setHighlightedId(sectionId);
        showToast(`Membuka ${labelMap[nextView]}`);
        scrollTimerRef.current = window.setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          scrollTimerRef.current = null;
        }, 120);
        highlightTimerRef.current = window.setTimeout(() => {
          setHighlightedId((prev) => (prev === sectionId ? null : prev));
          highlightTimerRef.current = null;
        }, 4200);
      } else {
        setHighlightedId(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [view, showToast]
  );

  const handleToggleComplete = (chapterId: string) => {
    setCompletedChapters((prev) => {
      const next = prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId];
      try {
        window.localStorage.setItem(STORAGE_COMPLETED, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSaveScore = (pct: number) => {
    setBestQuizScore((prev) => {
      const next = prev === null ? pct : Math.max(prev, pct);
      try {
        window.localStorage.setItem(STORAGE_BEST_QUIZ, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleOpenAsk = (prefill?: string) => {
    setAskInitialPrompt(prefill || '');
    setAskOpen(true);
  };

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    setSfxEnabled(next);
    if (next) {
      playClickSound();
    }
  };

  const toggleFallback = () => {
    playClickSound();
    const next = !fallbackOn;
    setFallbackOn(next);
    setDeviceFallbackEnabled(next);
  };

  const handleVoiceChange = (nextVoice: VoiceOption) => {
    playClickSound();
    setVoice(nextVoice);
    setVoiceOption(nextVoice);
    stopNarration();
  };

  const handleRateChange = (nextRate: number) => {
    playClickSound();
    setRate(nextRate);
    setPlaybackRate(nextRate);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && askOpen) {
        setAskOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [askOpen]);

  const activeChapter = CHAPTERS.find((c) => c.id === view) || null;
  const isChapterView = activeChapter !== null;

  return (
    <div className="min-h-screen flex flex-col relative">
      <RoyalBackground />

      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-30 bg-[#F9F6EE]/92 backdrop-blur-md border-b border-[#DFD6C4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              playClickSound();
              handleNavigate('home');
            }}
            className="font-display text-2xl font-bold tracking-tight text-[#1E1916] hover:text-[#6A1B29] transition-colors whitespace-nowrap shrink-0"
          >
            Bahasa Diraja
          </button>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5C5248]"
          >
            <button
              type="button"
              onClick={() => {
                playClickSound();
                handleNavigate('home');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                view === 'home'
                  ? 'text-[#6A1B29] border-[#6A1B29]'
                  : 'border-transparent hover:text-[#1E1916] hover:border-[#DFD6C4]'
              }`}
            >
              Muka Depan
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                handleNavigate(isChapterView ? view : 'bab-1');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isChapterView
                  ? 'text-[#6A1B29] border-[#6A1B29]'
                  : 'border-transparent hover:text-[#1E1916] hover:border-[#DFD6C4]'
              }`}
            >
              Bab
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                handleNavigate('glosari');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                view === 'glosari'
                  ? 'text-[#6A1B29] border-[#6A1B29]'
                  : 'border-transparent hover:text-[#1E1916] hover:border-[#DFD6C4]'
              }`}
            >
              Glosari
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                handleNavigate('kuiz');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                view === 'kuiz'
                  ? 'text-[#6A1B29] border-[#6A1B29]'
                  : 'border-transparent hover:text-[#1E1916] hover:border-[#DFD6C4]'
              }`}
            >
              Kuiz
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                handleOpenAsk();
              }}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#6A1B29] hover:border-[#A87B22] transition-colors"
            >
              Tanya Guru
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                handleNavigate('bab-1');
              }}
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-medium text-white bg-[#6A1B29] rounded-md hover:bg-[#51131E] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              Mula Belajar
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound();
                setMobileMenuOpen((o) => !o);
              }}
              className="md:hidden p-2 rounded-md text-[#1E1916] hover:bg-[#EFE9DC] min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Menu navigasi"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#DFD6C4] bg-[#F9F6EE] px-4 py-3 space-y-1">
            {(
              [
                { id: 'home', label: 'Muka Depan' },
                { id: 'bab-1', label: 'Bab 1: Pengenalan' },
                { id: 'bab-2', label: 'Bab 2: Ciri-ciri Khusus' },
                { id: 'bab-3', label: 'Bab 3: Sebutan Diri' },
                { id: 'bab-4', label: 'Bab 4: Fungsi Komunikasi' },
                { id: 'bab-5', label: 'Bab 5: Kesimpulan' },
                { id: 'glosari', label: 'Glosari & Lampiran I' },
                { id: 'kuiz', label: 'Kuiz Interaktif' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  handleNavigate(item.id);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium ${
                  view === item.id
                    ? 'bg-[#6A1B29] text-white'
                    : 'text-[#3B332C] hover:bg-[#EFE9DC]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setMobileMenuOpen(false);
                handleOpenAsk();
              }}
              className="w-full text-left px-3 py-2.5 rounded-md text-sm font-medium text-[#6A1B29] hover:bg-[#EFE9DC]"
            >
              Ruang Bertanya
            </button>
          </div>
        )}
      </header>

      {/* Workspace Utility Strip — Audio Voice & Click SFX Controls */}
      <div className="relative z-10 bg-[#F2ECE0]/85 border-b border-[#E3DAC6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5C5248]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-medium text-[#1E1916]">Suara Bahasa Melayu:</span>
            <div className="inline-flex items-center p-0.5 bg-white border border-[#DFD6C4] rounded-md">
              <button
                type="button"
                onClick={() => handleVoiceChange('Kore')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  voice === 'Kore'
                    ? 'bg-[#6A1B29] text-white'
                    : 'text-[#5C5248] hover:text-[#1E1916]'
                }`}
              >
                Guru Wanita
              </button>
              <button
                type="button"
                onClick={() => handleVoiceChange('Charon')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  voice === 'Charon'
                    ? 'bg-[#6A1B29] text-white'
                    : 'text-[#5C5248] hover:text-[#1E1916]'
                }`}
              >
                Guru Lelaki
              </button>
            </div>

            <div className="inline-flex items-center gap-1">
              {[0.85, 1, 1.15].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRateChange(r)}
                  className={`px-2 py-1 rounded border text-xs tabular-nums transition-colors ${
                    rate === r
                      ? 'bg-white border-[#A87B22] text-[#6A1B29] font-medium'
                      : 'border-transparent hover:bg-white/60 text-[#5C5248]'
                  }`}
                >
                  {r === 1 ? '1.0x' : `${r}x`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(audioState.status === 'playing' || audioState.status === 'paused' || audioState.status === 'ended') && (
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    if (audioState.status === 'playing') {
                      pauseNarration();
                    } else if (audioState.status === 'paused') {
                      resumeNarration();
                    } else {
                      replayNarration();
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#6A1B29] text-white text-xs font-medium whitespace-nowrap hover:bg-[#51131E] transition-colors"
                  title={audioState.status === 'playing' ? 'Jeda audio' : 'Sambung atau main semula audio'}
                >
                  {audioState.status === 'playing' ? (
                    <>
                      <Pause className="w-3 h-3" />
                      <span>Jeda</span>
                    </>
                  ) : audioState.status === 'paused' ? (
                    <>
                      <Play className="w-3 h-3" />
                      <span>Sambung</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw className="w-3 h-3" />
                      <span>Ulang</span>
                    </>
                  )}
                </button>
                {(audioState.status === 'playing' || audioState.status === 'paused') && (
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      replayNarration();
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#DFD6C4] bg-white text-[#5C5248] hover:border-[#A87B22] hover:text-[#6A1B29] text-xs font-medium whitespace-nowrap transition-colors"
                    title="Main semula dari awal"
                    aria-label="Main semula audio dari awal"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span className="hidden sm:inline">Ulang</span>
                  </button>
                )}
              </div>
            )}

            {(audioState.status === 'playing' ||
              audioState.status === 'paused' ||
              audioState.status === 'loading') && (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  stopNarration();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#DFD6C4] bg-white text-[#6A1B29] text-xs font-medium whitespace-nowrap hover:border-[#6A1B29] transition-colors"
              >
                <Square className="w-3 h-3" />
                <span>Henti</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleFallback}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border transition-colors whitespace-nowrap ${
                fallbackOn
                  ? 'border-[#DECFA8] bg-[#FAF5E9] text-[#5C4514] hover:border-[#A87B22]'
                  : 'border-[#DFD6C4] bg-white text-[#6B5F52] hover:border-[#A87B22]'
              }`}
              title={
                fallbackOn
                  ? 'Jika audio studio mencapai had harian, penjana suara peranti Bahasa Melayu akan dimainkan secara automatik'
                  : 'Hanya gunakan audio studio yang telah disimpan'
              }
            >
              <span>{fallbackOn ? 'Sandaran Suara: Auto' : 'Sandaran Suara: Mati'}</span>
            </button>

            <button
              type="button"
              onClick={toggleSfx}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#DFD6C4] bg-white text-[#1E1916] hover:border-[#A87B22] transition-colors whitespace-nowrap"
              title={sfxOn ? 'Matikan bunyi klik butang' : 'Hidupkan bunyi klik butang'}
            >
              {sfxOn ? (
                <Volume2 className="w-3.5 h-3.5 text-[#A87B22]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#8C7F70]" />
              )}
              <span>{sfxOn ? 'Bunyi Klik: Aktif' : 'Bunyi Klik: Senyap'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 flex-1">
        {view === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onOpenAsk={handleOpenAsk}
            completedChapters={completedChapters}
            bestQuizScore={bestQuizScore}
          />
        )}

        {activeChapter && (
          <ChapterView
            chapter={activeChapter}
            highlightedId={highlightedId}
            isCompleted={completedChapters.includes(activeChapter.id)}
            onToggleComplete={handleToggleComplete}
            onNavigate={handleNavigate}
            onOpenAsk={handleOpenAsk}
          />
        )}

        {view === 'glosari' && <GlossaryView />}

        {view === 'kuiz' && (
          <QuizView
            bestScore={bestQuizScore}
            onSaveScore={handleSaveScore}
            onNavigateChapter={(num) => handleNavigate(`bab-${num}` as ViewId)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#DFD6C4] bg-[#F4EFE4] py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C5248]">
          <div className="space-y-1">
            <p className="font-semibold text-[#1E1916]">
              Rujukan Utama: {BOOK_METADATA.title} ({BOOK_METADATA.edition})
            </p>
            <p>
              {BOOK_METADATA.author} · {BOOK_METADATA.publisher}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                handleNavigate('home');
              }}
              className="hover:text-[#6A1B29] transition-colors"
            >
              Muka Depan
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                handleNavigate('glosari');
              }}
              className="hover:text-[#6A1B29] transition-colors"
            >
              Glosari
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                handleNavigate('kuiz');
              }}
              className="hover:text-[#6A1B29] transition-colors"
            >
              Kuiz
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                handleOpenAsk();
              }}
              className="hover:text-[#6A1B29] transition-colors"
            >
              Ruang Bertanya
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Ruang Bertanya Quick Button */}
      {!askOpen && (
        <button
          type="button"
          onClick={() => {
            playClickSound();
            handleOpenAsk();
          }}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 bg-[#6A1B29] text-white text-sm font-medium rounded-full shadow-[0_12px_28px_-8px_rgba(106,27,41,0.55)] hover:bg-[#51131E] transition-transform hover:-translate-y-0.5 min-h-[46px]"
          aria-label="Buka Ruang Bertanya"
        >
          <MessageCircleQuestion className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Tanya Guru</span>
        </button>
      )}

      {/* Navigation Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 bg-[#1E1916] text-white text-xs font-medium rounded-md shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* Smart Q&A & Auto-Navigation Drawer */}
      <AskDrawer
        isOpen={askOpen}
        initialPrompt={askInitialPrompt}
        currentView={view}
        onClose={() => setAskOpen(false)}
        onClearInitialPrompt={() => setAskInitialPrompt('')}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
