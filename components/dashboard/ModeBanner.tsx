"use client";

import { Upload } from "lucide-react";
import { useCVStore } from "@/store/cvStore";

interface ModeBannerProps {
  onUploadCV: () => void;
}

export function ModeBanner({ onUploadCV }: ModeBannerProps) {
  const { mode } = useCVStore();
  if (mode === "personalized") return null;

  return (
    <div className="border border-dashed border-indigo-200 bg-indigo-50 rounded-xl p-4 mb-4 flex items-center gap-3">
      <Upload size={20} className="text-indigo-400 flex-shrink-0" />
      <div className="flex-1">
        <p className="text-sm font-semibold text-indigo-700">Personaliza tu búsqueda — Sube tu CV</p>
        <p className="text-xs text-indigo-500 mt-0.5">
          Análisis con IA · Vacantes ordenadas por compatibilidad exacta
        </p>
      </div>
      <button
        onClick={onUploadCV}
        className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors flex-shrink-0"
      >
        Subir ahora →
      </button>
    </div>
  );
}
