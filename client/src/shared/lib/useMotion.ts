import { useState, useSyncExternalStore } from "react";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function subscribe(callback: () => void) {
  reducedMotion.addEventListener("change", callback);
  return () => reducedMotion.removeEventListener("change", callback);
}

export function useMotion() {
  const prefersReducedMotion = useSyncExternalStore(
    subscribe,
    () => reducedMotion.matches,
  );
  const [paused, setPaused] = useState(false);

  function toggleMotion() {
    setPaused((current) => !current);
  }

  return {
    paused: prefersReducedMotion || paused,
    toggleMotion: prefersReducedMotion ? undefined : toggleMotion,
  };
}
