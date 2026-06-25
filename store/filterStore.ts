"use client";

import { create } from "zustand";

interface FilterStore {
  search: string;
  modality: string | null;
  dateFilter: "24h" | null;
  setSearch: (s: string) => void;
  setModality: (m: string | null) => void;
  setDateFilter: (d: "24h" | null) => void;
}

export const useFilterStore = create<FilterStore>((set) => ({
  search: "",
  modality: null,
  dateFilter: null,
  setSearch: (search) => set({ search }),
  setModality: (modality) => set({ modality }),
  setDateFilter: (dateFilter) => set({ dateFilter }),
}));
