import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { AudioDiagnosticSnapshot, TestSoundResult } from '../game/audio/audioUnlockHelpers';

export interface AudioDiagnosticStripProps {
  isEnglish: boolean;
  getDiagnostic: () => AudioDiagnosticSnapshot;
  subscribeAudioState: (listener: () => void) => () => void;
  onTestSound: () => TestSoundResult;
}

export const AudioDiagnosticStrip: React.FC<AudioDiagnosticStripProps> = ({
  isEnglish,
  getDiagnostic,
  subscribeAudioState,
  onTestSound,
}) => {
  const [diag, setDiag] = useState<AudioDiagnosticSnapshot>(() => getDiagnostic());
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setDiag(getDiagnostic());
    const unsub = subscribeAudioState(() => {
      setDiag(getDiagnostic());
    });
    return unsub;
  }, [getDiagnostic, subscribeAudioState]);

  const handleTest = () => {
    const res = onTestSound();
    setDiag(getDiagnostic());
    if (res.status === 'played') {
      setFeedback(isEnglish ? 'Played OK' : 'Přehráno OK');
    } else if (res.status === 'muted') {
      setFeedback(isEnglish ? 'Muted — turn on sound' : 'Ztlumeno — zapni zvuk');
    } else if (res.status === 'queued') {
      setFeedback(isEnglish ? 'Unlocking… tap again if silent' : 'Odemykám… klepni znovu');
    } else if (res.status === 'unavailable') {
      setFeedback(isEnglish ? 'AudioContext unavailable' : 'WebAudio nedostupné');
    } else {
      setFeedback(isEnglish ? `State: ${res.state}` : `Stav: ${res.state}`);
    }
    window.setTimeout(() => setFeedback(null), 2600);
  };

  const isRunning = diag.state === 'running';
  const dotClass = isRunning ? 'bg-[#39E75F]' : diag.state === 'not created' ? 'bg-[#9BB2CE]' : 'bg-[#FFD600]';
  const srLabel = diag.sampleRate ? `${diag.sampleRate} Hz` : '—';

  return (
    <div
      className="settings-audio-diag flex flex-wrap items-center justify-between rounded-xl border border-[#35547A] bg-[#0B1624]/90"
      style={{ padding: 'clamp(4px, 0.8dvh, 8px) var(--ui-pad)', gap: 'var(--ui-gap-sm)' }}
    >
      <div
        className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 font-body font-semibold text-[#CBE8FF]"
        style={{ fontSize: 'var(--ui-text-xs)' }}
        data-testid="audio-diagnostic"
      >
        <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${dotClass}`} aria-hidden="true" />
        <span className="font-bold text-[#F4F8FF]" data-testid="audio-diagnostic-state">
          {diag.state}
        </span>
        <span className="text-[#8FB0D1]" data-testid="audio-diagnostic-rate">{srLabel}</span>
        {feedback && <span className="font-bold text-[#FFE875]" data-testid="audio-test-feedback">{feedback}</span>}
        {!feedback && diag.lastError && (
          <span className="truncate text-[#FF8A9B]" title={diag.lastError}>{diag.lastError}</span>
        )}
      </div>

      <button
        type="button"
        onClick={handleTest}
        className="fluid-btn-sm flex shrink-0 cursor-pointer items-center border-2 border-[#00E5FF] bg-[#00E5FF]/18 font-body font-extrabold text-[#7CEEFF] hover:bg-[#00E5FF]/28"
        style={{ minHeight: 'clamp(30px, 5.4dvh, 40px)', height: 'clamp(30px, 5.4dvh, 40px)', fontSize: 'var(--ui-text-xs)' }}
      >
        <Volume2 className="fluid-icon-sm" />
        <span>{isEnglish ? 'Test sound' : 'Test zvuku'}</span>
      </button>
    </div>
  );
};
