"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsStore {
  reducedMotion: boolean;
  lowEffects: boolean;
  soundEnabled: boolean;
  toggleReducedMotion: () => void;
  toggleLowEffects: () => void;
  toggleSound: () => void;
}

export const useSettingsStore = create<SettingsStore>()(persist(
  (set) => ({
    reducedMotion: false,
    lowEffects: false,
    soundEnabled: false,
    toggleReducedMotion: () => set((state) => ({ reducedMotion: !state.reducedMotion })),
    toggleLowEffects: () => set((state) => ({ lowEffects: !state.lowEffects })),
    toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
  }),
  {
    name: "quality-court-settings",
    skipHydration: true,
    merge: (saved, current) => ({
      ...current,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      ...(saved as Partial<SettingsStore> | undefined),
    }),
  },
));
