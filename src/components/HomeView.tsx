import React from 'react';
import { ArrowRight, BookOpen, HelpCircle, MessageCircleQuestion } from 'lucide-react';
import { BOOK_METADATA, CHAPTERS } from '../data/bookContent';
import type { ViewId } from '../data/types';
import { HeritageImage } from './HeritageImage';
import { CardAudioButtons } from './AudioControls';
import { playClickSound } from '../utils/sfx';

const IMG_HERO_PALACE = '/src/assets/images/hero_istana_melayu_1797686921087.jpg';
const IMG_COVER_MANUSCRIPT = '/src/assets/images/cover_manuskrip_diraja_1797686919687.jpg';
const IMG_SONGKET = '/src/assets/images/bab_ciri_songket_1797686922415.jpg';
const IMG_ARCHIVE = '/src/assets/images/glosari_arkib_klasik_1797686922404.jpg';

interface HomeViewProps {
  onNavigate: (view: ViewId, sectionId?: string) => void;
  onOpenAsk: (prefill?: string) => void;
  completedChapters: string[];
  bestQuizScore: number | null;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onOpenAsk,
  completedChapters,
  bestQuizScore,
}) => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
      {/* Hero / Muka Depan */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <div className="text-xs font-medium tracking-wide text-[#5C5248] flex flex-wrap items-center gap-2">
            <span>Dewan Bahasa dan Pustaka</span>
            <span aria-hidden="true">·</span>
            <span>Edisi Baharu</span>
            <span aria-hidden="true">·</span>
            <span>ISBN {BOOK_METADATA.isbn}</span>
          </div>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.03] tracking-tight text-[#1E1916] text-balance">
            Bahasa Diraja
          </h1>

          <p className="text-base sm:text-lg text-[#4A4138] leading-relaxed max-w-xl">
            Panduan pembelajaran interaktif berdasarkan karya{' '}
            <strong className="font-semibold text-[#1E1916]">{BOOK_METADATA.author}</strong>.
            Dengar bacaan dan penerangan suara Bahasa Melayu semula jadi pada setiap petak,
            uji kefahaman melalui kuiz, atau minta guru membuka mana-mana bab secara terus.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onNavigate('bab-1');
              }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#6A1B29] text-white text-sm font-medium rounded-md hover:bg-[#51131E] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <span>Mula Bab 1</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound();
                onOpenAsk();
              }}
              className="inline-flex items-center gap-2 px-5 py-3 bg-white text-[#1E1916] border border-[#DFD6C4] text-sm font-medium rounded-md hover:border-[#A87B22] hover:bg-[#FBF8F1] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <MessageCircleQuestion className="w-4 h-4 text-[#A87B22]" />
              <span>Buka Ruang Bertanya</span>
            </button>
          </div>

          <div className="pt-2 border-t border-[#E6DEC9]">
            <p className="text-xs text-[#6B5F52] mb-2">Audio pengenalan muka depan</p>
            <CardAudioButtons
              id="home-welcome"
              readText={BOOK_METADATA.welcomeAudio}
              readLabel="Dengar Pengenalan"
            />
          </div>
        </div>

        {/* Royal Manuscript Cover Photograph */}
        <div className="lg:col-span-5 flex">
          <div className="w-full rounded-xl border border-[#DFD6C4] bg-white p-2 shadow-[0_18px_48px_-28px_rgba(30,25,22,0.34)] flex">
            <HeritageImage
              src={IMG_COVER_MANUSCRIPT}
              alt="Manuskrip klasik Bahasa Diraja berbalut kulit merah hati berukir emas di atas kain songket tenunan Melayu"
              className="w-full rounded-lg aspect-[3/4] lg:aspect-auto lg:h-full"
              imgClassName="object-cover object-center"
              fallbackTitle="Bahasa Diraja"
            >
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#1A0D0E]/90 via-[#1A0D0E]/25 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 text-left space-y-1.5 text-white">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#E6C77A]">
                  Siri Pedoman Bahasa
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-none">
                  Bahasa Diraja
                </h2>
                <p className="text-xs sm:text-sm text-white/90 font-medium">
                  {BOOK_METADATA.author}
                </p>
                <p className="text-[11px] text-white/75 pt-1 border-t border-white/20">
                  {BOOK_METADATA.publisher}
                </p>
              </div>
            </HeritageImage>
          </div>
        </div>
      </section>

      {/* Atmospheric Balairung Seri Showcase Strip */}
      <section className="rounded-xl border border-[#DFD6C4] bg-white p-2 shadow-[0_14px_40px_-28px_rgba(30,25,22,0.28)]">
        <HeritageImage
          src={IMG_HERO_PALACE}
          alt="Balairung Seri istana Melayu tradisional berlantaikan kayu berukir emas dengan langsir songket merah hati dan keemasan"
          className="w-full rounded-lg aspect-[16/9] sm:aspect-[21/9]"
          imgClassName="object-cover object-center"
          fallbackTitle="Balairung Seri · Warisan Istana Melayu"
        >
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#1A120E]/82 via-[#1A120E]/42 to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10 max-w-xl space-y-2 text-white">
            <p className="text-xs tracking-[0.18em] uppercase text-[#E6C77A]">
              Warisan Kebudayaan Melayu
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-semibold leading-tight text-balance">
              Mencerminkan kehalusan, sopan santun dan adab tertib tinggi
            </h2>
            <p className="text-xs sm:text-sm text-white/85 hidden sm:block">
              Pelajari lima bab utama daripada pengenalan, ciri-ciri khusus, sebutan diri,
              sebelas fungsi komunikasi hingga gelaran rasmi diraja Malaysia.
            </p>
            <div className="pt-1">
              <CardAudioButtons
                id="home-banner"
                readText="Warisan Kebudayaan Melayu. Mencerminkan kehalusan, sopan santun dan adab tertib tinggi. Pelajari lima bab utama daripada pengenalan, ciri-ciri khusus, sebutan diri, sebelas fungsi komunikasi hingga gelaran rasmi diraja Malaysia."
                readLabel="Dengar Ringkasan"
                compact
              />
            </div>
          </div>
        </HeritageImage>
      </section>

      {/* Kata Pengantar & Prakata */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="bg-white border border-[#DFD6C4] rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs text-[#6B5F52]">Kata Pengantar Edisi Baharu · hlm. vii</div>
            <blockquote className="font-display text-xl sm:text-2xl leading-snug text-[#1E1916] italic">
              “{BOOK_METADATA.forewordQuote}”
            </blockquote>
            <div className="text-sm text-[#5C5248] pt-1">
              <span className="font-semibold text-[#1E1916]">{BOOK_METADATA.forewordAuthor}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{BOOK_METADATA.forewordRole}</span>
            </div>
          </div>
          <CardAudioButtons
            id="home-foreword"
            readText={`Kata Pengantar Edisi Baharu oleh ${BOOK_METADATA.forewordAuthor}. ${BOOK_METADATA.forewordQuote}`}
            explainText="Dato Haji A. Aziz Deraman mengingatkan kita bahawa Bahasa Diraja bukan sekadar perkataan lama, tetapi warisan sopan santun dan adab tertib tinggi bangsa Melayu yang perlu dipelihara untuk generasi akan datang."
          />
        </article>

        <article className="bg-white border border-[#DFD6C4] rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs text-[#6B5F52]">Prakata Edisi Pertama · hlm. xiv</div>
            <blockquote className="font-display text-xl sm:text-2xl leading-snug text-[#1E1916] italic">
              “{BOOK_METADATA.prefaceQuote}”
            </blockquote>
            <div className="text-sm text-[#5C5248] pt-1">
              <span className="font-semibold text-[#1E1916]">{BOOK_METADATA.prefaceAuthor}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{BOOK_METADATA.prefaceRole}</span>
            </div>
          </div>
          <CardAudioButtons
            id="home-preface"
            readText={`Prakata Edisi Pertama oleh Profesor ${BOOK_METADATA.prefaceAuthor}. ${BOOK_METADATA.prefaceQuote}`}
            explainText="Prof Asmah Haji Omar menulis buku ini supaya setiap rakyat Malaysia — sama ada penuntut, pengkaji, ataupun masyarakat umum — bersedia dan beradab apabila berada dalam situasi rasmi yang melibatkan institusi diraja."
          />
        </article>
      </section>

      {/* Kandungan / Daftar Bab */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DFD6C4] pb-4">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E1916]">
              Kandungan Buku
            </h2>
            <p className="text-sm text-[#5C5248] mt-1">
              Pilih mana-mana bab untuk membaca dan mendengar penerangan penuh, atau tanya di Ruang Bertanya.
            </p>
          </div>
          <div className="text-xs text-[#5C5248] tabular-nums whitespace-nowrap shrink-0">
            Kemajuan bacaan: {completedChapters.length} / {CHAPTERS.length} bab
            {bestQuizScore !== null && ` · Skor kuiz terbaik: ${bestQuizScore}%`}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CHAPTERS.map((chapter) => {
            const isRead = completedChapters.includes(chapter.id);
            return (
              <div
                key={chapter.id}
                className="bg-white border border-[#DFD6C4] rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-[#A87B22] transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6B5F52]">
                    <span>
                      Bab {chapter.number} · {chapter.pages}
                    </span>
                    {isRead && <span className="text-[#6A1B29] font-medium">Telah dibaca</span>}
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#1E1916] leading-tight">
                    {chapter.title}
                  </h3>
                  <p className="text-sm text-[#5C5248] leading-relaxed">{chapter.subtitle}</p>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#EFE8DA]">
                  <CardAudioButtons
                    id={`home-${chapter.id}`}
                    readText={`Bab ${chapter.number}: ${chapter.title}. ${chapter.subtitle}`}
                    compact
                  />
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      onNavigate(chapter.id);
                    }}
                    className="w-full inline-flex items-center justify-between px-3.5 py-2 text-sm font-medium text-[#6A1B29] bg-[#FBF6F1] hover:bg-[#6A1B29] hover:text-white border border-[#E6DACB] hover:border-[#6A1B29] rounded-md transition-colors min-h-[40px]"
                  >
                    <span>Buka Bab {chapter.number}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Lampiran I & Glosari card with archival thumbnail */}
          <div className="bg-[#F5EFE2] border border-[#DED2B8] rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#A87B22] transition-colors">
            <HeritageImage
              src={IMG_ARCHIVE}
              alt="Lembaran arkib klasik bertatahkan ukiran emas di atas meja kayu"
              className="w-full aspect-[16/9]"
              fallbackTitle="Glosari & Lampiran I"
            >
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#1E1916]/60 via-transparent to-transparent pointer-events-none"
                aria-hidden="true"
              />
            </HeritageImage>
            <div className="p-6 flex flex-col flex-1 justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs text-[#6B5F52]">Lampiran I · hlm. 39 & Kosa Kata</div>
                <h3 className="font-display text-2xl font-semibold text-[#1E1916] leading-tight flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#A87B22] shrink-0" />
                  <span>Glosari Diraja</span>
                </h3>
                <p className="text-sm text-[#5C5248] leading-relaxed">
                  Cari dan dengar sebutan ungkapan Lampiran I serta kosa kata penting lengkap dengan arah gerak rujukan (A → B atau B → A).
                </p>
              </div>
              <div className="space-y-3">
                <CardAudioButtons
                  id="home-glosari-card"
                  readText="Glosari Diraja berdasarkan Lampiran Satu halaman 39. Cari dan dengar sebutan ungkapan Lampiran Satu serta kosa kata penting lengkap dengan arah gerak rujukan daripada Raja kepada rakyat atau daripada rakyat kepada Raja."
                  compact
                />
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    onNavigate('glosari');
                  }}
                  className="w-full inline-flex items-center justify-between px-3.5 py-2 text-sm font-medium text-[#1E1916] bg-white hover:bg-[#A87B22] hover:text-white border border-[#D7C8A8] hover:border-[#A87B22] rounded-md transition-colors min-h-[40px]"
                >
                  <span>Buka Glosari</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Kuiz & Ruang Bertanya Band */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="relative rounded-xl overflow-hidden text-white flex flex-col justify-between p-7 sm:p-8 gap-5 min-h-[240px]">
          <img
            src={IMG_SONGKET}
            alt="Tenunan songket diraja merah hati bermotifkan bintang bersegi lapan emas"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#3B0D16]/94 via-[#561420]/84 to-[#561420]/70"
            aria-hidden="true"
          />
          <div className="relative z-10 space-y-2">
            <div className="text-xs text-[#F2D89B]">20 soalan · Bab 1 hingga Bab 5</div>
            <h2 className="font-display text-3xl font-semibold">Uji Kefahaman Anda</h2>
            <p className="text-sm text-white/90 leading-relaxed">
              Jawab kuiz interaktif berdasarkan fakta tepat dalam buku Bahasa Diraja. Setiap soalan dan huraian dilengkapi audio suara Bahasa Melayu.
            </p>
          </div>
          <div className="relative z-10 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onNavigate('kuiz');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#6A1B29] text-sm font-semibold rounded-md hover:bg-[#F5EFE2] transition-colors whitespace-nowrap min-h-[42px]"
            >
              <span>Mula Kuiz</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="inline-flex">
              <CardAudioButtons
                id="home-kuiz-card"
                readText="Uji Kefahaman Anda. Dua puluh soalan daripada Bab 1 hingga Bab 5. Jawab kuiz interaktif berdasarkan fakta tepat dalam buku Bahasa Diraja. Setiap soalan dan huraian dilengkapi audio suara Bahasa Melayu."
                readLabel="Dengar"
                compact
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#DFD6C4] rounded-xl p-7 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="text-xs text-[#6B5F52] flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-[#A87B22]" />
              <span>Bimbingan terus & arahan suara</span>
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#1E1916]">
              Kurang Faham? Tanya Sahaja
            </h2>
            <p className="text-sm text-[#5C5248] leading-relaxed">
              Taip atau sebut soalan anda dalam Bahasa Melayu. Jika anda berkata{' '}
              <strong className="text-[#1E1916]">“buka bab 2”</strong>, laman ini akan terus membawa anda ke Bab 2 secara automatik.
            </p>
          </div>
          <div className="space-y-3">
            <CardAudioButtons
              id="home-ask-card"
              readText="Kurang Faham? Tanya Sahaja. Taip atau sebut soalan anda dalam Bahasa Melayu. Jika anda berkata buka bab 2, laman ini akan terus membawa anda ke Bab 2 secara automatik."
              readLabel="Dengar"
              compact
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  onOpenAsk('Tolong buka bab 2');
                }}
                className="px-4 py-2 text-xs font-medium text-[#1E1916] bg-[#F5EFE2] border border-[#DFD6C4] rounded-md hover:border-[#A87B22] transition-colors whitespace-nowrap min-h-[38px]"
              >
                Cuba: “Tolong buka bab 2”
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  onOpenAsk('Apa beza beta dengan patik?');
                }}
                className="px-4 py-2 text-xs font-medium text-[#1E1916] bg-[#F5EFE2] border border-[#DFD6C4] rounded-md hover:border-[#A87B22] transition-colors whitespace-nowrap min-h-[38px]"
              >
                Cuba: “Apa beza beta dengan patik?”
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
