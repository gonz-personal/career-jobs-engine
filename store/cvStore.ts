"use client";

import { create } from "zustand";
import type { CVProfile } from "@/types";

interface CVStore {
  mode: "general" | "personalized";
  activeCV: CVProfile | null;
  cvList: CVProfile[];
  setActiveCV: (cv: CVProfile | null) => void;
  setCVList: (list: CVProfile[]) => void;
}

export const useCVStore = create<CVStore>((set) => ({
  mode: "general",
  activeCV: null,
  cvList: [],
  setActiveCV: (cv) =>
    set({ activeCV: cv, mode: cv ? "personalized" : "general" }),
  setCVList: (list) => set({ cvList: list }),
}));
