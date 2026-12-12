"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { defaultPortfolio, readPortfolio, type PortfolioContent } from "@/data/portfolio-content";

interface PortfolioStore {
  content: PortfolioContent;
  save: (value: unknown) => void;
}

export const usePortfolioContent = create<PortfolioStore>()(persist(
  (set) => ({
    content: defaultPortfolio,
    save: (value) => set({ content: readPortfolio(value) }),
  }),
  {
    name: "quality-court-portfolio",
    skipHydration: true,
    partialize: ({ content }) => ({ content }),
    merge: (saved, current) => {
      try {
        return { ...current, content: readPortfolio((saved as Partial<PortfolioStore>)?.content) };
      } catch {
        return current;
      }
    },
  },
));
