import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';

type PomodoroCardProps = {
  title: string;
  activeTask?: string;
  config?: string;
  summary?: string;
  footnote?: string;
};

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;
const LONG_BREAK_SECONDS = 15 * 60;

export function PomodoroCard({ title, activeTask, config, summary, footnote }: PomodoroCardProps) {
  const [phase, setPhase] = useState<'fokus' | 'istirahat'>('fokus');
  const [longBreak, setLongBreak] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!running || secondsLeft > 0) return;
    if (phase === 'fokus') {
      const next = completed + 1;
      setCompleted(next);
      setPhase('istirahat');
      setLongBreak(next % 4 === 0);
      setSecondsLeft(next % 4 === 0 ? LONG_BREAK_SECONDS : BREAK_SECONDS);
    } else {
      setPhase('fokus');
      setLongBreak(false);
      setSecondsLeft(FOCUS_SECONDS);
      setRunning(false);
    }
  }, [running, secondsLeft, phase, completed]);

  const advancePhase = () => {
    if (phase === 'fokus') {
      const next = completed + 1;
      setCompleted(next);
      setPhase('istirahat');
      setLongBreak(next % 4 === 0);
      setSecondsLeft(next % 4 === 0 ? LONG_BREAK_SECONDS : BREAK_SECONDS);
    } else {
      setPhase('fokus');
      setLongBreak(false);
      setSecondsLeft(FOCUS_SECONDS);
      setRunning(false);
    }
  };

  const reset = () => {
    setRunning(false);
    setPhase('fokus');
    setLongBreak(false);
    setSecondsLeft(FOCUS_SECONDS);
  };

  const total =
    phase === 'fokus' ? FOCUS_SECONDS : longBreak ? LONG_BREAK_SECONDS : BREAK_SECONDS;
  const progress = Math.round(((total - secondsLeft) / total) * 100);
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-medium text-slate-400">{title}</p>
        {config ? (
          <button
            type="button"
            className="rounded-full border border-line/15 px-2 py-0.5 font-mono text-[10px] text-slate-400 transition-colors hover:border-line/30 hover:text-slate-200"
          >
            {config}
          </button>
        ) : (
          <span className="rounded-full border border-line/15 px-2 py-0.5 font-mono text-[10px] text-slate-400">
            {phase === 'fokus'
              ? `Fokus · sesi ke-${completed + 1}`
              : longBreak
                ? 'Istirahat panjang'
                : 'Istirahat'}
          </span>
        )}
      </div>

      {activeTask ? (
        <div className="mt-3">
          <p className="text-[10px] font-medium text-slate-400">Tugas aktif</p>
          <button
            type="button"
            className="mt-1 flex w-full items-center justify-between gap-2 rounded-lg border border-line/15 bg-well/35 px-2.5 py-1.5 text-[11px] text-slate-200 transition-colors hover:border-line/30"
          >
            <span className="truncate">{activeTask}</span>
            <span className="shrink-0 text-slate-500">▾</span>
          </button>
        </div>
      ) : null}

      <div className="mt-4 flex flex-col items-center gap-3">
        <p className="font-mono text-4xl font-semibold tabular-nums tracking-tight text-slate-100">
          {minutes}:{seconds}
        </p>
        <div className="h-1 w-full max-w-[220px] overflow-hidden rounded-full bg-neutral/10">
          <div className="h-full rounded-full bg-cyan-400 transition-all" style={{ width: `${progress}%` }} />
        </div>
        {config ? (
          <p className="text-[10px] text-slate-500">
            {phase === 'fokus'
              ? `Fokus · sesi ke-${completed + 1} dari 4`
              : longBreak
                ? 'Istirahat panjang'
                : 'Istirahat'}
          </p>
        ) : null}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setRunning((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-500/25"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Jeda' : 'Mulai'}
          </button>
          <button
            type="button"
            onClick={advancePhase}
            className="flex items-center gap-1.5 rounded-lg border border-line/15 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Lewati
          </button>
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-1.5 rounded-lg border border-line/15 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {summary ? <p className="text-[10px] text-slate-500">{summary}</p> : null}
      </div>

      {footnote ? (
        <p className="mt-3 border-t border-line/10 pt-2 text-center text-[9px] leading-relaxed text-slate-500">
          {footnote}
        </p>
      ) : null}
    </div>
  );
}
