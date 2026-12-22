import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { GLOSSARY_ENTRIES } from '../data/glossary';
import { RoyalOrnament } from './RoyalOrnament';
import { HeritageImage } from './HeritageImage';
import { CardAudioButtons } from './AudioControls';
import { playClickSound } from '../utils/sfx';

const IMG_ARCHIVE = '/src/assets/images/glosari_arkib_klasik_1797686922404.jpg';

type DirectionFilter = 'all' | 'lampiran' | 'B → A' | 'A → B' | 'A, B';

export const GlossaryView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<DirectionFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (filter === 'lampiran' && !entry.fromLampiran) return false;
      if (filter !== 'all' && filter !== 'lampiran' && !entry.direction.includes(filter)) {
        return false;
      }
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.meaning.toLowerCase().includes(q) ||
        (entry.note?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, filter]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-start gap-6 pb-6 border-b border-[#DFD6C4]">
        <div className="hidden sm:block shrink-0 pt-1">
          <RoyalOrnament size={80} strokeColor="#A87B22" />
        </div>
        <div className="space-y-2.5 flex-1">
          <div className="text-xs text-[#6B5F52]">Lampiran I (hlm. 39) · Kosa Kata Bab 1–5</div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1E1916]">
            Glosari Bahasa Diraja
          </h1>
          <p className="text-sm sm:text-base text-[#4A4138] leading-relaxed max-w-2xl">
            Simbol <strong className="font-semibold text-[#1E1916]">A</strong> merujuk kepada pihak
            atas (Raja), manakala <strong className="font-semibold text-[#1E1916]">B</strong>{' '}
            merujuk kepada pihak bawah (rakyat). Klik butang Baca pada setiap petak untuk mendengar
            sebutan dan maksudnya dalam Bahasa Melayu.
          </p>
          <div className="pt-1">
            <CardAudioButtons
              id="glossary-intro"
              readText="Glosari Bahasa Diraja berdasarkan Lampiran Satu halaman 39 dan kosa kata Bab 1 hingga Bab 5. Simbol A merujuk kepada pihak atas iaitu Raja, manakala simbol B merujuk kepada pihak bawah iaitu rakyat. Klik butang Dengar Sebutan pada setiap petak untuk mendengar sebutan dan maksudnya dalam Bahasa Melayu."
              readLabel="Dengar Pengenalan Glosari"
              compact
            />
          </div>
        </div>
      </header>

      <div className="rounded-xl border border-[#DFD6C4] bg-white p-1.5 shadow-[0_12px_32px_-24px_rgba(30,25,22,0.28)]">
        <HeritageImage
          src={IMG_ARCHIVE}
          alt="Naskhah arkib Melayu klasik bertatahkan hiasan birai emas di atas meja kayu berukir"
          caption="Khazanah kata dan ungkapan diraja berdasarkan Lampiran I (hlm. 39) serta Bab 1–5"
          fallbackTitle="Glosari Bahasa Diraja"
          className="w-full rounded-lg aspect-[16/7] sm:aspect-[21/6]"
        >
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#1A120E]/72 via-[#1A120E]/12 to-transparent pointer-events-none"
            aria-hidden="true"
          />
        </HeritageImage>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#7D6C56] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari perkataan atau maksud (cth: santap, duli)..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DFD6C4] rounded-lg focus:outline-none focus:border-[#6A1B29] min-h-[42px]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2ECE0] border border-[#E0D6C1] rounded-lg self-start">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'lampiran', label: 'Lampiran I' },
              { id: 'B → A', label: 'B → A' },
              { id: 'A → B', label: 'A → B' },
              { id: 'A, B', label: 'A, B' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playClickSound();
                setFilter(tab.id);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                filter === tab.id
                  ? 'bg-white text-[#6A1B29] shadow-sm'
                  : 'text-[#5C5248] hover:text-[#1E1916]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-[#6B5F52] tabular-nums">
        Menunjukkan {filtered.length} daripada {GLOSSARY_ENTRIES.length} ungkapan
      </p>

      {/* Glossary Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#DFD6C4] rounded-xl p-10 text-center space-y-2">
          <p className="font-display text-2xl text-[#1E1916]">Tiada entri dijumpai</p>
          <p className="text-sm text-[#5C5248]">
            Cuba kata kunci lain seperti “ampun”, “beradu”, atau “patik”.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((entry) => (
            <article
              key={entry.term}
              className="bg-white border border-[#DFD6C4] rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#A87B22] transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B5F52]">
                  <span className="font-medium text-[#6A1B29]">{entry.direction}</span>
                  {entry.fromLampiran && <span>Lampiran I</span>}
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#1E1916]">
                  {entry.term}
                </h2>
                <p className="text-sm text-[#3B332C] leading-relaxed">{entry.meaning}</p>
                {entry.note && <p className="text-xs text-[#6B5F52]">{entry.note}</p>}
              </div>

              <div className="pt-2 border-t border-[#F0E9DC]">
                <CardAudioButtons
                  id={`glossary-${entry.term}`}
                  readText={entry.audioText}
                  readLabel="Dengar Sebutan"
                  compact
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
