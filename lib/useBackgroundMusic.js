"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { setAudioVolume } from "@/lib/audioBoost";

// Memutar elemen <audio> otomatis saat dibuka; jika diblokir browser sebelum
// interaksi, sentuhan/klik pertama di mana saja langsung menyalakannya.
export function attachAutoplayWithUnlock(
  a,
  { volume = 1, onPlayChange, shouldPlay = () => true } = {},
) {
  if (!a) return () => {};
  setAudioVolume(a, volume);

  let active = true;
  const events = ["pointerdown", "pointerup", "click", "touchend", "keydown"];

  const cleanup = () => {
    active = false;
    for (const ev of events) {
      window.removeEventListener(ev, onFirst);
    }
  };

  const tryStart = () => {
    if (!active || !shouldPlay()) return;
    setAudioVolume(a, volume);
    if (!a.paused) {
      onPlayChange?.(true);
      cleanup();
      return;
    }
    a.play()
      .then(() => {
        if (shouldPlay()) onPlayChange?.(true);
        cleanup();
      })
      .catch(() => {
        onPlayChange?.(false);
      });
  };

  function onFirst(e) {
    if (e.target?.closest?.("[data-music-toggle]")) return;
    tryStart();
  }

  for (const ev of events) {
    window.addEventListener(ev, onFirst, { passive: true });
  }
  tryStart();

  return cleanup;
}

// Hook pemutar musik latar streaming dengan dukungan fallback sentuhan pertama.
export function useBackgroundMusic(enabled, volume = 1) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);
  const cancelUnlockRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    const a = audioRef.current;
    if (!a) return undefined;

    const cleanup = attachAutoplayWithUnlock(a, {
      volume,
      onPlayChange: setPlaying,
    });
    cancelUnlockRef.current = cleanup;

    return () => {
      cleanup();
      cancelUnlockRef.current = null;
      a.pause();
    };
  }, [enabled, volume]);

  const toggleMusic = useCallback(() => {
    cancelUnlockRef.current?.();
    cancelUnlockRef.current = null;
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      setAudioVolume(a, volume);
      a.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      a.pause();
      setPlaying(false);
    }
  }, [volume]);

  return { audioRef, playing, toggleMusic };
}
