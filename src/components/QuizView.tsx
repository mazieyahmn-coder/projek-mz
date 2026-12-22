import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quiz';
import { RoyalOrnament } from './RoyalOrnament';
import { HeritageImage } from './HeritageImage';
import { CardAudioButtons } from './AudioControls';
import { playClickSound, playCorrectSound, playWrongSound } from '../utils/sfx';

const IMG_CEREMONY = '/src/assets/images/bab_nobat_istiadat_1797686922437.jpg';

interface QuizViewProps {
  bestScore: number | null;
  onSaveScore: (pct: number) => void;
  onNavigateChapter: (chapterNum: number) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  bestScore,
  onSaveScore,
  onNavigateChapter,
}) => {
  const [chapterFilter, setChapterFilter] = useState<number | 'all'>('all');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Array<{ qId: string; correct: boolean }>>([]);
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    if (chapterFilter === 'all') return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => q.chapter === chapterFilter);
  }, [chapterFilter]);

  const currentQ = questions[currentIdx];
  const scoreCount = answers.filter((a) => a.correct).length;

  const resetQuiz = (nextFilter: number | 'all' = chapterFilter) => {
    playClickSound();
    setChapterFilter(nextFilter);
    setCurrentIdx(0);
    setSelectedOption(null);
    setAnswers([]);
    setFinished(false);
  };

  const handleSelect = (optIdx: number) => {
    if (selectedOption !== null || !currentQ) return;
    setSelectedOption(optIdx);
    const isCorrect = optIdx === currentQ.correctIndex;
    if (isCorrect) {
      playCorrectSound();
    } else {
      playWrongSound();
    }
    setAnswers((prev) => [...prev, { qId: currentQ.id, correct: isCorrect }]);
  };

  const handleNext = () => {
    playClickSound();
    if (currentIdx + 1 >= questions.length) {
      const pct = Math.round((scoreCount / questions.length) * 100);
      onSaveScore(pct);
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
    }
  };

  const pct = questions.length > 0 ? Math.round((scoreCount / questions.length) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-start gap-6 pb-6 border-b border-[#DFD6C4]">
        <div className="hidden sm:block shrink-0 pt-1">
          <RoyalOrnament size={80} strokeColor="#A87B22" />
        </div>
        <div className="space-y-2 flex-1">
          <div className="text-xs text-[#6B5F52] tabular-nums">
            Ujian Kefahaman · {questions.length} soalan
            {bestScore !== null && ` · Skor terbaik: ${bestScore}%`}
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1E1916]">
            Kuiz Bahasa Diraja
          </h1>
          <p className="text-sm sm:text-base text-[#4A4138] leading-relaxed">
            Pilih keseluruhan buku atau fokus kepada satu bab sahaja. Setiap soalan dan penerangan
            disediakan dengan audio suara Bahasa Melayu.
          </p>
          <div className="pt-1">
            <CardAudioButtons
              id="quiz-intro"
              readText="Kuiz Bahasa Diraja. Pilih keseluruhan buku atau fokus kepada satu bab sahaja. Setiap soalan dan penerangan disediakan dengan audio suara Bahasa Melayu."
              readLabel="Dengar Arahan Kuiz"
              compact
            />
          </div>
        </div>
      </header>

      <div className="rounded-xl border border-[#DFD6C4] bg-white p-1.5 shadow-[0_12px_32px_-24px_rgba(30,25,22,0.28)]">
        <HeritageImage
          src={IMG_CEREMONY}
          alt="Susunan alat istiadat diraja Melayu dengan bantal baldu merah hati bersulam emas dan piala tembaga"
          caption="Uji penguasaan adab istana dan kosa kata diraja anda daripada Bab 1 hingga Bab 5"
          fallbackTitle="Kuiz Bahasa Diraja"
          className="w-full rounded-lg aspect-[16/7] sm:aspect-[21/6]"
        >
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#1A120E]/70 via-[#1A120E]/12 to-transparent pointer-events-none"
            aria-hidden="true"
          />
        </HeritageImage>
      </div>

      {/* Chapter Filter Segmented Control */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2ECE0] border border-[#E0D6C1] rounded-lg self-start w-fit">
        <button
          type="button"
          onClick={() => resetQuiz('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[34px] ${
            chapterFilter === 'all'
              ? 'bg-white text-[#6A1B29] shadow-sm'
              : 'text-[#5C5248] hover:text-[#1E1916]'
          }`}
        >
          Semua Bab
        </button>
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => resetQuiz(num)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[34px] ${
              chapterFilter === num
                ? 'bg-white text-[#6A1B29] shadow-sm'
                : 'text-[#5C5248] hover:text-[#1E1916]'
            }`}
          >
            Bab {num}
          </button>
        ))}
      </div>

      {/* Finished Summary */}
      {finished ? (
        <section className="bg-white border border-[#DFD6C4] rounded-xl p-8 sm:p-10 text-center space-y-6">
          <div className="flex justify-center">
            <RoyalOrnament size={104} strokeColor="#A87B22" />
          </div>
          <div className="space-y-2">
            <p className="text-xs text-[#6B5F52] tabular-nums">
              Keputusan Akhir · {chapterFilter === 'all' ? 'Semua Bab' : `Bab ${chapterFilter}`}
            </p>
            <h2 className="font-display text-5xl font-bold text-[#6A1B29] tabular-nums">
              {pct}%
            </h2>
            <p className="text-base text-[#3B332C] tabular-nums">
              Anda menjawab betul <strong>{scoreCount}</strong> daripada{' '}
              <strong>{questions.length}</strong> soalan.
            </p>
          </div>

          <CardAudioButtons
            id="quiz-result"
            readText={
              pct >= 80
                ? `Syabas! Anda memperoleh ${pct} peratus, iaitu ${scoreCount} daripada ${questions.length} soalan betul. Kefahaman anda tentang Bahasa Diraja sangat membanggakan.`
                : `Anda memperoleh ${pct} peratus, iaitu ${scoreCount} daripada ${questions.length} soalan betul. Jangan putus asa, ulang kaji semula bab berkenaan dan cuba lagi.`
            }
            readLabel="Dengar Keputusan"
          />

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => resetQuiz(chapterFilter)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6A1B29] text-white text-sm font-medium rounded-md hover:bg-[#51131E] transition-colors min-h-[42px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Cuba Semula</span>
            </button>
            {chapterFilter !== 'all' && (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  onNavigateChapter(chapterFilter);
                }}
                className="px-5 py-2.5 bg-[#F5EFE2] border border-[#DFD6C4] text-[#1E1916] text-sm font-medium rounded-md hover:border-[#A87B22] transition-colors min-h-[42px]"
              >
                Ulang Kaji Bab {chapterFilter}
              </button>
            )}
          </div>
        </section>
      ) : (
        currentQ && (
          <section className="bg-white border border-[#DFD6C4] rounded-xl p-6 sm:p-8 space-y-6">
            {/* Progress Row */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#6B5F52] tabular-nums">
                <span>
                  Soalan {currentIdx + 1} / {questions.length} · Bab {currentQ.chapter} ·{' '}
                  {currentQ.topic}
                </span>
                <span>Skor semasa: {scoreCount}</span>
              </div>
              <div className="h-1.5 w-full bg-[#EFE8DA] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#6A1B29] transition-all duration-300"
                  style={{
                    width: `${((currentIdx + (selectedOption !== null ? 1 : 0)) / questions.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1916] leading-snug">
                {currentQ.question}
              </h2>
              <CardAudioButtons
                id={`quiz-q-${currentQ.id}`}
                readText={`${currentQ.audioText} Pilihan jawapan: Pertama, ${currentQ.options[0]}. Kedua, ${currentQ.options[1]}. Ketiga, ${currentQ.options[2]}. Keempat, ${currentQ.options[3]}.`}
                readLabel="Bacakan Soalan"
                compact
              />
            </div>

            {/* Options */}
            <div className="space-y-3">
              {currentQ.options.map((opt, i) => {
                const isPicked = selectedOption === i;
                const isCorrect = i === currentQ.correctIndex;
                const revealed = selectedOption !== null;

                let style = 'bg-[#FCFBF8] border-[#DFD6C4] text-[#1E1916] hover:border-[#A87B22] hover:bg-[#F7F1E5]';
                if (revealed) {
                  if (isCorrect) {
                    style = 'bg-[#EDF7F1] border-[#2D6A4F] text-[#1B4332]';
                  } else if (isPicked && !isCorrect) {
                    style = 'bg-[#FDF2F3] border-[#9E2A2B] text-[#6A1B29]';
                  } else {
                    style = 'bg-[#FAF8F3] border-[#E7DEC8] text-[#7A6F64]';
                  }
                }

                return (
                  <button
                    key={i}
                    type="button"
                    disabled={revealed}
                    onClick={() => handleSelect(i)}
                    className={`w-full text-left px-4 py-3.5 rounded-lg border text-sm sm:text-[15px] leading-snug transition-colors flex items-center justify-between gap-3 min-h-[48px] ${style}`}
                  >
                    <span className="flex items-start gap-3">
                      <span className="font-semibold text-[#6A1B29] shrink-0 tabular-nums">
                        {String.fromCharCode(65 + i)}.
                      </span>
                      <span>{opt}</span>
                    </span>
                    {revealed && isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D6A4F] shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Betul</span>
                      </span>
                    )}
                    {revealed && isPicked && !isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E2A2B] shrink-0">
                        <XCircle className="w-4 h-4" />
                        <span>Kurang Tepat</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation after answering */}
            {selectedOption !== null && (
              <div className="bg-[#FAF5EB] border border-[#E2D0A4] rounded-lg p-5 space-y-3">
                <p className="text-sm font-semibold text-[#1E1916]">
                  {selectedOption === currentQ.correctIndex
                    ? 'Jawapan anda tepat!'
                    : 'Penerangan mengikut buku Bahasa Diraja:'}
                </p>
                <p className="text-sm text-[#3B332C] leading-relaxed">{currentQ.explanation}</p>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <CardAudioButtons
                    id={`quiz-exp-${currentQ.id}`}
                    readText={currentQ.explainAudio}
                    readLabel="Dengar Penerangan"
                    compact
                  />
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#6A1B29] text-white text-sm font-medium rounded-md hover:bg-[#51131E] transition-colors whitespace-nowrap min-h-[40px]"
                  >
                    <span>
                      {currentIdx + 1 >= questions.length ? 'Lihat Keputusan' : 'Soalan Seterusnya'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </section>
        )
      )}
    </div>
  );
};
