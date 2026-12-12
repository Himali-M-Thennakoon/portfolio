"use client";

import { create } from "zustand";
import type { CourtZoneId } from "@/types/portfolio";

export type PortfolioMode = "immersive" | "professional";
export type ExperienceState = "LOADING" | "INTRO" | "EXPLORING" | "PANEL_OPEN";

interface ExperienceStore {
  mode: PortfolioMode;
  experienceState: ExperienceState;
  activeZone: CourtZoneId | null;
  exploredZones: CourtZoneId[];
  introComplete: boolean;
  setMode: (mode: PortfolioMode) => void;
  setExperienceState: (state: ExperienceState) => void;
  selectZone: (zone: CourtZoneId) => void;
  closePanel: () => void;
  completeIntro: () => void;
}

export const useExperienceStore = create<ExperienceStore>((set) => ({
  mode: "immersive",
  experienceState: "INTRO",
  activeZone: null,
  exploredZones: [],
  introComplete: false,
  setMode: (mode) => set({ mode }),
  setExperienceState: (experienceState) => set({ experienceState }),
  selectZone: (zone) =>
    set((state) => ({
      activeZone: zone,
      exploredZones: state.exploredZones.includes(zone)
        ? state.exploredZones
        : [...state.exploredZones, zone],
      experienceState: "PANEL_OPEN",
    })),
  closePanel: () => set({ activeZone: null, experienceState: "EXPLORING" }),
  completeIntro: () => set({ introComplete: true, experienceState: "EXPLORING" }),
}));
