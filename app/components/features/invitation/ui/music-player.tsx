import { useEffect, useRef } from 'react';
import { Disc3, Pause, Play } from 'lucide-react';
import type { InvitationMusicData } from '../types';
import { setInvitationPlaying, useInvitationRuntime } from './invitation-runtime';

type MusicPlayerViewProps = {
  music?: InvitationMusicData;
};

export function MusicPlayerView({ music }: MusicPlayerViewProps) {
  const { opened, playing } = useInvitationRuntime();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasSource = Boolean(music?.url);

  useEffect(() => {
    const onOpened = () => {
      if (!audioRef.current || !hasSource) return;
      audioRef.current
        .play()
        .then(() => setInvitationPlaying(true))
        .catch(() => setInvitationPlaying(false));
    };
    window.addEventListener('inv:opened', onOpened);
    return () => window.removeEventListener('inv:opened', onOpened);
  }, [hasSource]);

  const togglePlay = () => {
    if (!hasSource || !audioRef.current) {
      setInvitationPlaying(!playing);
      return;
    }
    if (playing) {
      audioRef.current.pause();
      setInvitationPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setInvitationPlaying(true))
        .catch(() => setInvitationPlaying(false));
    }
  };

  if (!music || !opened) return null;

  return (
    <div className="fixed right-4 bottom-4 z-30 flex items-center gap-2 rounded-full border border-[var(--inv-border)] bg-[var(--inv-surface)]/95 px-3 py-2 text-[var(--inv-ink)] shadow-lg backdrop-blur-md">
      {hasSource && (
        <audio ref={audioRef} src={music.url} loop preload="none" aria-label={music.title} />
      )}
      <Disc3
        className={`h-4 w-4 text-[var(--inv-accent)] ${playing ? 'animate-spin' : ''}`}
      />
      <span className="max-w-[120px] truncate text-[11px] font-medium text-[var(--inv-muted)]">
        {music.title}
      </span>
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? 'Jeda musik' : 'Putar musik'}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--inv-accent)] text-[var(--inv-on-accent)] transition-transform active:scale-95"
      >
        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}
