import React, { useEffect, useState } from 'react';
import { Loader2, Pause, Play, RotateCcw, Volume2, MessageSquareText } from 'lucide-react';
import {
  formatAudioTime,
  hasSpeechSynthesis,
  playNarration,
  playWithDeviceVoice,
  replayNarration,
  retryStudioAudio,
  seekNarration,
  subscribeAudio,
  type AudioState,
  type NarrationMode,
} from '../utils/audioPlayer';
import { playClickSound } from '../utils/sfx';

export function useAudioState(): AudioState {
  const [audioState, setAudioState] = useState<AudioState>({
    activeId: null,
    activeMode: null,
    status: 'idle',
    source: 'none',
    voiceLabel: null,
    currentTime: 0,
    duration: 0,
    cached: false,
    fallbackNotice: null,
    errorMessage: null,
  });

  useEffect(() => {
    return subscribeAudio(setAudioState);
  }, []);

  return audioState;
}

const Equalizer: React.FC<{ light?: boolean }> = ({ light = false }) => (
  <span className="inline-flex items-end gap-[2px] h-3 w-3 shrink-0" aria-hidden="true">
    <span className={`w-[2px] h-full rounded-sm eq-bar ${light ? 'bg-white' : 'bg-[#6A1B29]'}`} style={{ animationDelay: '0ms' }} />
    <span className={`w-[2px] h-full rounded-sm eq-bar ${light ? 'bg-white' : 'bg-[#6A1B29]'}`} style={{ animationDelay: '180ms' }} />
    <span className={`w-[2px] h-full rounded-sm eq-bar ${light ? 'bg-white' : 'bg-[#6A1B29]'}`} style={{ animationDelay: '340ms' }} />
  </span>
);

interface CardAudioButtonsProps {
  id: string;
  readText: string;
  explainText?: string;
  readLabel?: string;
  explainLabel?: string;
  compact?: boolean;
  onAskAbout?: () => void;
}

export const CardAudioButtons: React.FC<CardAudioButtonsProps> = ({
  id,
  readText,
  explainText,
  readLabel = 'Baca',
  explainLabel = 'Terangkan',
  compact = false,
  onAskAbout,
}) => {
  const audio = useAudioState();
  const isReadActive = audio.activeId === id && audio.activeMode === 'read';
  const isExplainActive = audio.activeId === id && audio.activeMode === 'explain';
  const isCardActive = isReadActive || isExplainActive;
  const activeModeText = isExplainActive && explainText ? explainText : readText;
  const showError = isCardActive && audio.status === 'error' && audio.errorMessage;
  const showTransport =
    isCardActive && (audio.status === 'playing' || audio.status === 'paused' || audio.status === 'ended');

  const progressPct =
    showTransport && audio.duration > 0
      ? Math.min(100, Math.max(0, (audio.currentTime / audio.duration) * 100))
      : 0;

  const trigger = (mode: NarrationMode, text: string) => {
    playClickSound();
    playNarration(id, text, mode);
  };

  const renderBtnIcon = (isActive: boolean, defaultIcon: React.ReactNode) => {
    if (!isActive) return defaultIcon;
    if (audio.status === 'loading') return <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />;
    if (audio.status === 'playing') return <Pause className="w-3.5 h-3.5 shrink-0" />;
    if (audio.status === 'paused') return <Play className="w-3.5 h-3.5 shrink-0" />;
    if (audio.status === 'ended') return <RotateCcw className="w-3.5 h-3.5 shrink-0" />;
    return defaultIcon;
  };

  const renderBtnText = (isActive: boolean, defaultLabel: string) => {
    if (!isActive) return defaultLabel;
    if (audio.status === 'loading') return audio.cached ? 'Memuatkan...' : 'Menjana...';
    if (audio.status === 'playing') return 'Jeda';
    if (audio.status === 'paused') return 'Sambung';
    if (audio.status === 'ended') return 'Ulang';
    return defaultLabel;
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => trigger('read', readText)}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A1B29] ${
            compact ? 'px-2.5 py-1.5 text-xs min-h-[34px]' : 'px-3 py-1.5 text-xs font-medium min-h-[38px]'
          } ${
            isReadActive && (audio.status === 'playing' || audio.status === 'paused')
              ? 'bg-[#6A1B29] text-white border-[#6A1B29]'
              : isReadActive && audio.status === 'loading'
                ? 'bg-[#F2ECE0] text-[#6A1B29] border-[#6A1B29]/40'
                : isReadActive && audio.status === 'ended'
                  ? 'bg-[#FAF4E8] text-[#6A1B29] border-[#A87B22]'
                  : 'bg-white text-[#1E1916] border-[#DFD6C4] hover:border-[#A87B22] hover:bg-[#FBF8F1]'
          }`}
          title={
            isReadActive && audio.status === 'playing'
              ? 'Jeda bacaan'
              : isReadActive && audio.status === 'paused'
                ? 'Sambung bacaan'
                : 'Mainkan audio Bahasa Melayu'
          }
        >
          {isReadActive && audio.status === 'playing' && <Equalizer light />}
          {renderBtnIcon(isReadActive, <Volume2 className="w-3.5 h-3.5 text-[#A87B22] shrink-0" />)}
          <span>{renderBtnText(isReadActive, readLabel)}</span>
        </button>

        {explainText && (
          <button
            type="button"
            onClick={() => trigger('explain', explainText)}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A1B29] ${
              compact ? 'px-2.5 py-1.5 text-xs min-h-[34px]' : 'px-3 py-1.5 text-xs font-medium min-h-[38px]'
            } ${
              isExplainActive && (audio.status === 'playing' || audio.status === 'paused')
                ? 'bg-[#A87B22] text-white border-[#A87B22]'
                : isExplainActive && audio.status === 'loading'
                  ? 'bg-[#F2ECE0] text-[#6A1B29] border-[#A87B22]/50'
                  : isExplainActive && audio.status === 'ended'
                    ? 'bg-[#FAF4E8] text-[#5C4514] border-[#A87B22]'
                    : 'bg-[#F6F1E6] text-[#5C4514] border-[#DECFA8] hover:border-[#A87B22] hover:bg-[#EFE6D2]'
            }`}
            title={
              isExplainActive && audio.status === 'playing'
                ? 'Jeda penerangan'
                : isExplainActive && audio.status === 'paused'
                  ? 'Sambung penerangan'
                  : 'Dengar penerangan guru secara lisan'
            }
          >
            {isExplainActive && audio.status === 'playing' && <Equalizer light />}
            {renderBtnIcon(isExplainActive, <MessageSquareText className="w-3.5 h-3.5 shrink-0" />)}
            <span>{renderBtnText(isExplainActive, explainLabel)}</span>
          </button>
        )}

        {/* Replay button when playing or paused */}
        {isCardActive && (audio.status === 'playing' || audio.status === 'paused') && (
          <button
            type="button"
            onClick={() => {
              playClickSound();
              replayNarration(id, activeModeText, audio.activeMode || 'read');
            }}
            className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border bg-white text-[#5C5248] border-[#DFD6C4] hover:border-[#A87B22] hover:text-[#6A1B29] transition-colors ${
              compact ? 'px-2 py-1.5 text-xs min-h-[34px]' : 'px-2.5 py-1.5 text-xs font-medium min-h-[38px]'
            }`}
            title="Main semula dari awal"
            aria-label="Main semula audio dari awal"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Ulang</span>
          </button>
        )}

        {onAskAbout && (
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onAskAbout();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#5C5248] hover:text-[#6A1B29] underline decoration-[#DFD6C4] underline-offset-4 hover:decoration-[#6A1B29] transition-colors whitespace-nowrap shrink-0 min-h-[34px]"
          >
            Tanya
          </button>
        )}
      </div>

      {/* Compact progress bar when this card is active */}
      {showTransport && audio.duration > 0 && (
        <div className="flex items-center gap-2.5 max-w-xs">
          {audio.source === 'device' ? (
            <span className="relative flex-1 h-1 rounded-full bg-[#E8DFCE] overflow-hidden block">
              <span
                className={`block h-full transition-all duration-200 ${
                  isExplainActive ? 'bg-[#A87B22]' : 'bg-[#6A1B29]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </span>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = (e.clientX - rect.left) / Math.max(rect.width, 1);
                seekNarration(ratio);
              }}
              className="relative flex-1 h-2 flex items-center cursor-pointer group"
              aria-label="Lompat kedudukan audio"
            >
              <span className="w-full h-1 rounded-full bg-[#E8DFCE] overflow-hidden block">
                <span
                  className={`block h-full transition-all duration-100 ${
                    isExplainActive ? 'bg-[#A87B22]' : 'bg-[#6A1B29]'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </span>
            </button>
          )}
          <span className="text-[11px] text-[#6B5F52] tabular-nums shrink-0">
            {formatAudioTime(audio.currentTime)} / {formatAudioTime(audio.duration)}
          </span>
        </div>
      )}

      {showTransport && audio.source === 'device' && audio.fallbackNotice && (
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#6B5F52] bg-[#FAF5E9] border border-[#E6D7B2] rounded-md px-2.5 py-1 leading-snug max-w-md">
          <span>
            {audio.fallbackNotice}
            {audio.voiceLabel ? ` (${audio.voiceLabel})` : ''}
          </span>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              retryStudioAudio(id, activeModeText, audio.activeMode || 'read');
            }}
            className="font-medium text-[#6A1B29] hover:underline whitespace-nowrap"
          >
            Cuba audio studio
          </button>
        </div>
      )}

      {showError && (
        <div className="text-xs text-[#8C1D2E] bg-[#FDF2F3] border border-[#F2C9CF] rounded-md px-3 py-2 leading-snug space-y-1.5">
          <p>{audio.errorMessage}</p>
          {hasSpeechSynthesis() && (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                playWithDeviceVoice(id, activeModeText, audio.activeMode || 'read');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium bg-white text-[#6A1B29] border border-[#E4B8BF] rounded hover:border-[#6A1B29] transition-colors"
            >
              <Volume2 className="w-3 h-3" />
              <span>Jana &amp; Main Guna Suara Peranti</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
