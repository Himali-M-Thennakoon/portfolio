"use client";

import { create } from "zustand";

interface ChallengeStore {
  index: number;
  attempted: number;
  identified: number;
  incorrect: number;
  answered: boolean;
  lastCorrect: boolean | null;
  answer: (correct: boolean) => void;
  next: (total: number) => void;
  restart: () => void;
}

export const useChallengeStore = create<ChallengeStore>((set) => ({
  index: 0,
  attempted: 0,
  identified: 0,
  incorrect: 0,
  answered: false,
  lastCorrect: null,
  answer: (correct) =>
    set((state) => ({
      attempted: state.attempted + 1,
      identified: state.identified + (correct ? 1 : 0),
      incorrect: state.incorrect + (correct ? 0 : 1),
      answered: true,
      lastCorrect: correct,
    })),
  next: (total) =>
    set((state) => ({
      index: (state.index + 1) % total,
      answered: false,
      lastCorrect: null,
    })),
  restart: () =>
    set({ index: 0, attempted: 0, identified: 0, incorrect: 0, answered: false, lastCorrect: null }),
}));
