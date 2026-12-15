import { useSyncExternalStore } from 'react';

type RuntimeSnapshot = {
  opened: boolean;
  playing: boolean;
};

let snapshot: RuntimeSnapshot = {
  opened: false,
  playing: false,
};

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeInvitationRuntime(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getInvitationRuntimeSnapshot(): RuntimeSnapshot {
  return snapshot;
}

export function useInvitationRuntime() {
  return useSyncExternalStore(
    subscribeInvitationRuntime,
    getInvitationRuntimeSnapshot,
    getInvitationRuntimeSnapshot,
  );
}

export function openInvitationExperience() {
  snapshot = { opened: true, playing: true };
  emit();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('inv:opened'));
  }
}

export function setInvitationPlaying(playing: boolean) {
  if (snapshot.playing === playing) return;
  snapshot = { ...snapshot, playing };
  emit();
}

export function resetInvitationRuntime() {
  snapshot = { opened: false, playing: false };
  emit();
}
