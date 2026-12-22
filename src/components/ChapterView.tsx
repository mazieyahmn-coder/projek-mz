import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Loader2, Minus, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { CHAPTERS } from '../data/bookContent';
import type { ChapterData, ViewId } from '../data/types';
import { RoyalOrnament } from './RoyalOrnament';
import { HeritageImage } from './HeritageImage';
import { CardAudioButtons, useAudioState } from './AudioControls';
import { hasSpeechSynthesis, playNarration, playWithDeviceVoice, replayNarration } from '../utils/audioPlayer';
import { playClickSound } from '../utils/sfx';

const ExampleSpeakButton: React.FC<{ id: string; text: string; phrase: string }> = ({
  id,
  text,
  phrase,
}) => {
  const audio = useAudioState();
  const active = audio.activeId === id && audio.activeMode === 'read';
  const isLoading = active && audio.status === 'loading';
  const isPlaying = active && audio.status === 'playing';
  const isPaused = active && audio.status === 'paused';
  const isEnded = active && audio.status === 'ended';
  const isError = active && audio.status === 'error' && audio.errorMessage;

  return (
    <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            playClickSound();
            playNarration(id, text, 'read');
          }}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
            isPlaying || isPaused
              ? 'bg-[#6A1B29] text-white border-[#6A1B29]'
              : isLoading
                ? 'bg-[#F2ECE0] text-[#6A1B29] border-[#6A1B29]/40'
                : isEnded
                  ? 'bg-[#FAF4E8] text-[#6A1B29] border-[#A87B22]'
                  : 'text-[#6A1B29] bg-white border-[#DFD6C4] hover:border-[#A87B22]'
          }`}
          title={
            isPlaying
              ? `Jeda sebutan: ${phrase}`
              : isPaused
                ? `Sambung sebutan: ${phrase}`
                : isEnded
                  ? `Ulang sebutan: ${phrase}`
                  : `Dengar sebutan: ${phrase}`
          }
        >
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          ) : isPlaying ? (
            <Pause className="w-3.5 h-3.5 shrink-0" />
          ) : isPaused ? (
            <Play className="w-3.5 h-3.5 shrink-0" />
          ) : isEnded ? (
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-[#A87B22] shrink-0" />
          )}
          <span>
            {isLoading ? 'Muat...' : isPlaying ? 'Jeda' : isPaused ? 'Sambung' : isEnded ? 'Ulang' : 'Sebut'}
          </span>
        </button>

        {(isPlaying || isPaused) && (
          <button
            type="button"
            onClick={() => {
              playClickSound();
              replayNarration(id, text, 'read');
            }}
            className="inline-flex items-center justify-center p-1.5 text-[#5C5248] bg-white border border-[#DFD6C4] hover:border-[#A87B22] hover:text-[#6A1B29] rounded-md transition-colors min-h-[34px] min-w-[34px]"
            title={`Main semula: ${phrase}`}
            aria-label={`Main semula: ${phrase}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {active && (isPlaying || isPaused || isEnded) && audio.source === 'device' && (
        <span className="text-[10.5px] text-[#6B5F52] leading-tight">
          Suara peranti (sandaran)
        </span>
      )}

      {isError && (
        <div className="text-[11px] text-[#8C1D2E] bg-[#FDF2F3] border border-[#F2C9CF] rounded px-2.5 py-1.5 max-w-xs space-y-1">
          <p>{audio.errorMessage}</p>
          {hasSpeechSynthesis() && (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                playWithDeviceVoice(id, text, 'read');
              }}
              className="font-medium text-[#6A1B29] underline underline-offset-2"
            >
              Main guna suara peranti
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const CHAPTER_IMAGES: Record<string, { src: string; alt: string; caption: string }> = {
  'bab-1': {
    src: '/src/assets/images/hero_istana_melayu_1797686921087.jpg',
    alt: 'Balairung Seri istana Melayu tradisional berlantaikan kayu berukir emas',
    caption: 'Bab 1 · Konteks rasmi dan warisan bahasa istana di Balairung Seri',
  },
  'bab-2': {
    src: '/src/assets/images/bab_ciri_songket_1797686922415.jpg',
    alt: 'Tenunan songket diraja merah hati bermotifkan bintang bersegi lapan emas',
    caption: 'Bab 2 · Keindahan pola tenunan melambangkan kehalusan ciri-ciri khusus Bahasa Diraja',
  },
  'bab-3': {
    src: '/src/assets/images/cover_manuskrip_diraja_1797686919687.jpg',
    alt: 'Manuskrip klasik berbalut kulit merah hati dengan tempat dakwat tembaga dan kalam',
    caption: 'Bab 3 · Tertib sebutan diri dan gerak rujukan dalam persuratan serta tuturan diraja',
  },
  'bab-4': {
    src: '/src/assets/images/bab_nobat_istiadat_1797686922437.jpg',
    alt: 'Bantal baldu sulam emas, selempang diraja dan piala tembaga dalam balai istana',
    caption: 'Bab 4 · Adab istiadat dan sebelas fungsi komunikasi dalam kalangan Raja dan rakyat',
  },
  'bab-5': {
    src: '/src/assets/images/glosari_arkib_klasik_1797686922404.jpg',
    alt: 'Naskhah arkib Melayu klasik terbuka dengan hiasan birai emas dan kanta pembesar',
    caption: 'Bab 5 · Warisan klasik abad ke-17 hingga ke-18 serta gelaran rasmi diraja Malaysia',
  },
};

interface ChapterViewProps {
  chapter: ChapterData;
  highlightedId: string | null;
  isCompleted: boolean;
  onToggleComplete: (chapterId: string) => void;
  onNavigate: (view: ViewId, sectionId?: string) => void;
  onOpenAsk: (prefill?: string) => void;
}

/** Interactive Gerak Rujukan visualizer for Bab 3 */
const GerakRujukanInteractive: React.FC = () => {
  const [selected, setSelected] = useState<'up' | 'down' | 'equal'>('up');

  const details = {
    up: {
      title: 'Bawah ke Atas (B → A)',
      badge: 'Wujud dalam Bahasa Diraja',
      desc: 'Rakyat atau pihak lebih rendah bercakap kepada Raja. Menggunakan kata patik, Tuanku, ampun, junjung kasih, dan mohon.',
      example: '“Ampun Tuanku, patik mohon limpah perkenan Duli Tuanku.”',
      audio:
        'Gerak rujukan dari bawah ke atas. Digunakan apabila rakyat bercakap kepada Raja. Contohnya: Ampun Tuanku, patik mohon limpah perkenan Duli Tuanku.',
    },
    down: {
      title: 'Atas ke Bawah (A → B)',
      badge: 'Wujud dalam Bahasa Diraja',
      desc: 'Raja bercakap kepada rakyat atau pihak lebih rendah. Raja menggunakan beta untuk diri sendiri, dan bebas memakai gelaran biasa untuk rakyat.',
      example: '“Beta berharap semua rakyat terus hidup bersatu padu.”',
      audio:
        'Gerak rujukan dari atas ke bawah. Digunakan apabila Raja bertutur kepada rakyat. Contohnya: Beta berharap semua rakyat terus hidup bersatu padu.',
    },
    equal: {
      title: 'Setara (Sama Taraf)',
      badge: 'Tiada dalam Bahasa Diraja',
      desc: 'Hanya wujud dalam bahasa biasa (sesama rakan). Walaupun dua orang Sultan bertemu, seorang tetap merendahkan diri sebagai adinda atau anakanda.',
      example: 'Dalam bahasa diraja, tetap dibentuk sebagai bawah ke atas / atas ke bawah.',
      audio:
        'Gerak rujukan setara tidak wujud dalam bahasa diraja. Walaupun dua orang Sultan bertemu, seorang daripada baginda tetap membahasakan diri sebagai adinda atau anakanda.',
    },
  }[selected];

  return (
    <div className="bg-[#F6F1E6] border border-[#DED2B8] rounded-xl p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-semibold text-[#1E1916]">
            Rajah Interaktif Gerak Rujukan
          </h3>
          <p className="text-xs text-[#5C5248] mt-0.5">
            Klik mana-mana arah untuk memahami cara sapaan digunakan dalam Bab 3.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-white border border-[#DFD6C4] rounded-lg self-start">
          {(
            [
              { id: 'up', label: 'Bawah → Atas', icon: ArrowUp },
              { id: 'down', label: 'Atas → Bawah', icon: ArrowDown },
              { id: 'equal', label: 'Setara', icon: Minus },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                playClickSound();
                setSelected(id);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                selected === id
                  ? 'bg-[#6A1B29] text-white'
                  : 'text-[#5C5248] hover:text-[#1E1916]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-[#E5DCC9] rounded-lg p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-xl font-semibold text-[#1E1916]">{details.title}</h4>
          <span
            className={`text-xs font-semibold ${
              selected === 'equal' ? 'text-[#8C1D2E]' : 'text-[#2D6A4F]'
            }`}
          >
            {details.badge}
          </span>
        </div>
        <p className="text-sm text-[#4A4138] leading-relaxed">{details.desc}</p>
        <p className="text-sm font-medium text-[#6A1B29] italic">{details.example}</p>
        <CardAudioButtons
          id={`gerak-${selected}`}
          readText={details.audio}
          readLabel="Dengar Contoh Ini"
          compact
        />
      </div>
    </div>
  );
};

/** Interactive Bahasa Halus vs Diraja check on Bab 1 */
const DiglosiaExplorer: React.FC = () => {
  const [mode, setMode] = useState<'diraja' | 'biasa'>('diraja');
  const active =
    mode === 'diraja'
      ? {
          title: 'Bahasa Diraja (± standard + halus)',
          note: 'Sentiasa halus. Mempunyai kelainan dialek istana (Kedah, Kelantan, Terengganu, Perak) dan bahasa diraja standard untuk majlis rasmi & tulisan.',
          sample: '“Ampun Tuanku, patik mohon limpah perkenan Duli Tuanku.”',
          audio:
            'Bahasa diraja sentiasa bersifat halus. Ia mempunyai dialek istana seperti Kedah, Kelantan, Terengganu dan Perak, serta bahasa diraja standard untuk majlis rasmi.',
        }
      : {
          title: 'Bahasa Bukan Diraja (– standard, halus / kasar)',
          note: 'Tiada sekatan diraja. Wujud dalam ragam standard atau bukan standard, serta boleh bersifat halus (sopan) atau kasar.',
          sample: '“Boleh saya minta izin sebentar, tuan?”',
          audio:
            'Bahasa bukan diraja ialah bahasa biasa yang tiada sekatan diraja. Ia boleh jadi bahasa halus seperti bercakap sopan dengan guru, atau bahasa kasar dalam perbualan harian.',
        };

  return (
    <div className="bg-[#F6F1E6] border border-[#DED2B8] rounded-xl p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-semibold text-[#1E1916]">
            Bandingkan Ragam Bahasa
          </h3>
          <p className="text-xs text-[#5C5248] mt-0.5">
            Berdasarkan rumusan diglosia Bahasa Melayu (hlm. 5).
          </p>
        </div>
        <div className="inline-flex items-center p-1 bg-white border border-[#DFD6C4] rounded-lg self-start">
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setMode('diraja');
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors min-h-[34px] ${
              mode === 'diraja' ? 'bg-[#6A1B29] text-white' : 'text-[#5C5248] hover:text-[#1E1916]'
            }`}
          >
            Bahasa Diraja
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setMode('biasa');
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors min-h-[34px] ${
              mode === 'biasa' ? 'bg-[#6A1B29] text-white' : 'text-[#5C5248] hover:text-[#1E1916]'
            }`}
          >
            Bahasa Bukan Diraja
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E5DCC9] rounded-lg p-5 space-y-3">
        <h4 className="font-display text-xl font-semibold text-[#1E1916]">{active.title}</h4>
        <p className="text-sm text-[#4A4138] leading-relaxed">{active.note}</p>
        <p className="text-sm font-medium text-[#6A1B29] italic">{active.sample}</p>
        <CardAudioButtons id={`diglosia-${mode}`} readText={active.audio} compact />
      </div>
    </div>
  );
};

export const ChapterView: React.FC<ChapterViewProps> = ({
  chapter,
  highlightedId,
  isCompleted,
  onToggleComplete,
  onNavigate,
  onOpenAsk,
}) => {
  const idx = CHAPTERS.findIndex((c) => c.id === chapter.id);
  const prevChapter = idx > 0 ? CHAPTERS[idx - 1] : null;
  const nextChapter = idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Chapter Switcher Strip */}
      <nav
        aria-label="Navigasi antara bab"
        className="flex flex-wrap items-center gap-1.5 pb-4 border-b border-[#DFD6C4]"
      >
        {CHAPTERS.map((c) => {
          const active = c.id === chapter.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                playClickSound();
                onNavigate(c.id);
              }}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                active
                  ? 'bg-[#6A1B29] text-white'
                  : 'text-[#5C5248] hover:text-[#1E1916] hover:bg-[#EFE9DC]'
              }`}
            >
              Bab {c.number}: {c.shortTitle}
            </button>
          );
        })}
      </nav>

      {/* Chapter Editorial Banner Image */}
      {CHAPTER_IMAGES[chapter.id] && (
        <div className="rounded-xl border border-[#DFD6C4] bg-white p-1.5 shadow-[0_12px_32px_-24px_rgba(30,25,22,0.28)]">
          <HeritageImage
            src={CHAPTER_IMAGES[chapter.id].src}
            alt={CHAPTER_IMAGES[chapter.id].alt}
            caption={CHAPTER_IMAGES[chapter.id].caption}
            fallbackTitle={chapter.title}
            className="w-full rounded-lg aspect-[16/7] sm:aspect-[21/7]"
          >
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#1A120E]/72 via-[#1A120E]/15 to-transparent pointer-events-none"
              aria-hidden="true"
            />
          </HeritageImage>
        </div>
      )}

      {/* Chapter Title Block */}
      <header className="flex flex-col sm:flex-row sm:items-start gap-6 pb-8 border-b border-[#DFD6C4]">
        <div className="shrink-0 hidden sm:block pt-1">
          <RoyalOrnament size={88} strokeColor="#A87B22" />
        </div>
        <div className="space-y-3 flex-1">
          <div className="text-xs text-[#6B5F52] flex flex-wrap items-center gap-2">
            <span>Bab {chapter.number}</span>
            <span aria-hidden="true">·</span>
            <span>{chapter.pages}</span>
            <span aria-hidden="true">·</span>
            <span>{chapter.cards.length} petak pembelajaran</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1E1916] leading-tight text-balance">
            {chapter.title}
          </h1>
          <p className="text-base text-[#4A4138] leading-relaxed max-w-2xl">
            {chapter.subtitle}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <CardAudioButtons
              id={`${chapter.id}-intro`}
              readText={chapter.introAudio}
              readLabel={`Dengar Ringkasan Bab ${chapter.number}`}
            />
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onToggleComplete(chapter.id);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap min-h-[38px] ${
                isCompleted
                  ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]'
                  : 'bg-white text-[#5C5248] border-[#DFD6C4] hover:border-[#2D6A4F] hover:text-[#2D6A4F]'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isCompleted ? 'Selesai Dibaca' : 'Tandakan Selesai'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Section Quick Jump Links */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#5C5248]">
        <span className="font-medium text-[#1E1916]">Lompat ke:</span>
        {chapter.cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => {
              playClickSound();
              const el = document.getElementById(card.id);
              el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            className="hover:text-[#6A1B29] underline decoration-[#DFD6C4] underline-offset-4 hover:decoration-[#6A1B29] transition-colors whitespace-nowrap"
          >
            {card.code} {card.title.split('(')[0].trim()}
          </button>
        ))}
      </div>

      {/* Special Interactive Diagrams for Bab 1 & Bab 3 */}
      {chapter.id === 'bab-1' && <DiglosiaExplorer />}
      {chapter.id === 'bab-3' && <GerakRujukanInteractive />}

      {/* Lesson Cards (Petak Pembelajaran) */}
      <div className="space-y-6">
        {chapter.cards.map((card) => {
          const isHighlighted = highlightedId === card.id;
          return (
            <article
              key={card.id}
              id={card.id}
              className={`bg-white border rounded-xl p-6 sm:p-8 space-y-5 transition-all scroll-mt-24 ${
                isHighlighted
                  ? 'border-[#A87B22] animate-card-highlight'
                  : 'border-[#DFD6C4]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs text-[#6B5F52] tabular-nums">
                    Bahagian {card.code} · {card.pages}
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1916] leading-snug">
                    {card.title}
                  </h2>
                </div>
              </div>

              <p className="text-[15px] text-[#3B332C] leading-[1.7] max-w-[72ch]">
                {card.summary}
              </p>

              {card.points && card.points.length > 0 && (
                <ul className="space-y-2 text-[14.5px] text-[#3B332C] leading-relaxed pl-5 list-disc marker:text-[#A87B22]">
                  {card.points.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              )}

              {card.quote && (
                <figure className="bg-[#F8F4EC] border border-[#E6DEC9] rounded-lg p-5 space-y-3">
                  <blockquote className="font-display text-lg sm:text-xl italic text-[#1E1916] leading-relaxed">
                    {card.quote.text}
                  </blockquote>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <figcaption className="text-xs text-[#6B5F52]">{card.quote.source}</figcaption>
                    <CardAudioButtons
                      id={`${card.id}-quote`}
                      readText={`${card.quote.text}. Sumber: ${card.quote.source}.`}
                      readLabel="Dengar Petikan"
                      compact
                    />
                  </div>
                </figure>
              )}

              {card.examples && card.examples.length > 0 && (
                <div className="divide-y divide-[#EFE8DA] border border-[#E6DEC9] rounded-lg overflow-hidden">
                  {card.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-[#FCFBF8] hover:bg-[#F6F1E6] transition-colors"
                    >
                      <div className="space-y-0.5">
                        <p className="font-medium text-[#1E1916] text-sm sm:text-[15px]">
                          {ex.phrase}
                        </p>
                        {(ex.meaning || ex.context || ex.direction) && (
                          <p className="text-xs text-[#5C5248] flex flex-wrap items-center gap-1.5">
                            {ex.meaning && <span>{ex.meaning}</span>}
                            {ex.meaning && ex.context && <span aria-hidden="true">·</span>}
                            {ex.context && <span>{ex.context}</span>}
                            {(ex.meaning || ex.context) && ex.direction && (
                              <span aria-hidden="true">·</span>
                            )}
                            {ex.direction && (
                              <span className="font-medium text-[#6A1B29]">{ex.direction}</span>
                            )}
                          </p>
                        )}
                      </div>
                      <ExampleSpeakButton
                        id={`${card.id}-ex-${i}`}
                        phrase={ex.phrase}
                        text={ex.meaning ? `${ex.phrase}. Bermaksud ${ex.meaning}.` : ex.phrase}
                      />
                    </div>
                  ))}
                </div>
              )}

              {card.table && (
                <div className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    {card.table.caption && (
                      <p className="text-xs font-medium text-[#5C5248]">{card.table.caption}</p>
                    )}
                    <CardAudioButtons
                      id={`${card.id}-table`}
                      readText={`${card.table.caption ? `${card.table.caption}. ` : ''}${card.table.rows
                        .map((row) =>
                          row
                            .map((cell, cIdx) => `${card.table!.headers[cIdx] || ''}: ${cell}`)
                            .join(', ')
                        )
                        .join('. ')}.`}
                      readLabel="Baca Jadual"
                      compact
                    />
                  </div>
                  <div className="overflow-x-auto border border-[#E6DEC9] rounded-lg">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead className="bg-[#F5EFE2] text-[#1E1916]">
                        <tr>
                          {card.table.headers.map((h, hIdx) => (
                            <th
                              key={`${h}-${hIdx}`}
                              className="px-4 py-2.5 font-semibold text-xs border-b border-[#E6DEC9] whitespace-nowrap"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFE8DA] bg-white tabular-nums">
                        {card.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-[#FCF9F2]">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-2.5 text-[13.5px] leading-snug ${
                                  cIdx === 0 ? 'font-medium text-[#1E1916]' : 'text-[#4A4138]'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {card.callout && (
                <div className="bg-[#FAF4E8] border border-[#E2D0A4] rounded-lg px-4 py-3.5 text-sm text-[#4A3B19] leading-relaxed space-y-2.5">
                  <p>
                    <strong className="font-semibold text-[#6A1B29] mr-1.5">
                      {card.callout.label}:
                    </strong>
                    <span>{card.callout.text}</span>
                  </p>
                  <CardAudioButtons
                    id={`${card.id}-callout`}
                    readText={`${card.callout.label}. ${card.callout.text}`}
                    readLabel="Dengar Nota"
                    compact
                  />
                </div>
              )}

              {/* Audio & Ask Controls on every petak */}
              <div className="pt-4 border-t border-[#EFE8DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <CardAudioButtons
                  id={card.id}
                  readText={card.readText}
                  explainText={card.explainText}
                  onAskAbout={() => onOpenAsk(`Boleh terangkan lebih lanjut tentang ${card.title}?`)}
                />
              </div>
            </article>
          );
        })}
      </div>

      {/* Chapter Footer Navigation */}
      <footer className="pt-6 border-t border-[#DFD6C4] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {prevChapter ? (
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onNavigate(prevChapter.id);
            }}
            className="inline-flex items-center gap-2 px-4 py-3 bg-white border border-[#DFD6C4] rounded-lg text-sm font-medium text-[#1E1916] hover:border-[#A87B22] transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 text-[#A87B22]" />
            <span>Bab {prevChapter.number}: {prevChapter.shortTitle}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onNavigate('home');
            }}
            className="inline-flex items-center gap-2 px-4 py-3 bg-white border border-[#DFD6C4] rounded-lg text-sm font-medium text-[#1E1916] hover:border-[#A87B22] transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 text-[#A87B22]" />
            <span>Kembali ke Muka Depan</span>
          </button>
        )}

        <div className="flex flex-wrap items-center gap-3 justify-end">
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onNavigate('kuiz');
            }}
            className="px-4 py-3 bg-[#F5EFE2] border border-[#DFD6C4] rounded-lg text-sm font-medium text-[#1E1916] hover:border-[#A87B22] transition-colors whitespace-nowrap min-h-[44px]"
          >
            Cuba Kuiz
          </button>

          {nextChapter ? (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onNavigate(nextChapter.id);
              }}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#6A1B29] text-white rounded-lg text-sm font-medium hover:bg-[#51131E] transition-colors whitespace-nowrap min-h-[44px]"
            >
              <span>Bab {nextChapter.number}: {nextChapter.shortTitle}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onNavigate('glosari');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#6A1B29] text-white rounded-lg text-sm font-medium hover:bg-[#51131E] transition-colors whitespace-nowrap min-h-[44px]"
            >
              <span>Buka Glosari</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
