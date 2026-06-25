"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { useCVStore } from "@/store/cvStore";

const PORTALS = [
  { key: "linkedin", label: "LinkedIn", color: "#0077B5" },
  { key: "occ", label: "OCC", color: "#F97316" },
  { key: "indeed", label: "Indeed", color: "#003A9B" },
  { key: "hireline", label: "Hireline", color: "#8B5CF6" },
  { key: "computrabajo", label: "Computrabajo", color: "#22C55E" },
  { key: "bumeran", label: "Bumeran", color: "#06B6D4" },
];

const SYNC_OPTIONS = ["Cada hora", "Cada 3h", "Cada 6h"];

const DEFAULT_KEYWORDS = [
  "Frontend Senior",
  "React Developer",
  "Next.js Developer",
  "TypeScript Developer",
];

export default function ConfiguracionPage() {
  const { activeCV } = useCVStore();
  const [keywords, setKeywords] = useState<string[]>([]);
  const [newKeyword, setNewKeyword] = useState("");
  const [addingKw, setAddingKw] = useState(false);
  const [activePortals, setActivePortals] = useState(PORTALS.map((p) => p.key));
  const [minSalary, setMinSalary] = useState(70);
  const [syncFreq, setSyncFreq] = useState("Cada 3h");

  // Per-CV localStorage key so each CV keeps its own keyword list
  const kwKey = activeCV ? `cje_keywords_${activeCV.id}` : "cje_keywords_default";

  useEffect(() => {
    const stored = localStorage.getItem(kwKey);
    if (stored) {
      setKeywords(JSON.parse(stored));
    } else {
      // CV activo → solo sus skills; sin CV → solo defaults
      const initial = activeCV?.skills?.slice(0, 6) ?? DEFAULT_KEYWORDS;
      setKeywords(initial);
      localStorage.setItem(kwKey, JSON.stringify(initial));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kwKey]);

  const saveKeywords = (kws: string[]) => {
    setKeywords(kws);
    localStorage.setItem(kwKey, JSON.stringify(kws));
  };

  const resetKeywords = () => {
    const fresh = activeCV?.skills?.slice(0, 6) ?? DEFAULT_KEYWORDS;
    saveKeywords(fresh);
  };

  const removeKeyword = (kw: string) => saveKeywords(keywords.filter((k) => k !== kw));

  const addKeyword = () => {
    const trimmed = newKeyword.trim();
    if (trimmed && !keywords.includes(trimmed)) {
      saveKeywords([...keywords, trimmed]);
    }
    setNewKeyword("");
    setAddingKw(false);
  };

  const togglePortal = (key: string) =>
    setActivePortals((prev) => prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]);

  return (
    <div className="p-6 overflow-auto h-full max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Alertas y configuración</h1>
      <p className="text-sm text-gray-500 mt-1">Personaliza cómo monitoreamos el mercado para ti.</p>

      <div className="flex flex-col gap-4 mt-6">
        {/* Keywords */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900">Palabras clave</h3>
          <div className="flex items-center justify-between mt-0.5 mb-3">
            <p className="text-xs text-gray-400">
              Vacantes con estas palabras serán priorizadas.
              {activeCV
                ? <span className="text-indigo-500"> Del CV: <strong>{activeCV.candidateName ?? activeCV.fileName}</strong></span>
                : <span> Sin CV activo.</span>}
            </p>
            <button onClick={resetKeywords} className="text-xs text-gray-400 hover:text-indigo-600 transition-colors flex-shrink-0 ml-2">
              Restaurar
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {keywords.map((kw) => (
              <span key={kw} className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-sm px-3 py-1 rounded-full flex items-center gap-1.5">
                {kw}
                <button onClick={() => removeKeyword(kw)} className="hover:text-indigo-900 transition-colors">
                  <X size={12} />
                </button>
              </span>
            ))}

            {/* Suggestions: skills del CV que el usuario borró y puede re-agregar */}
            {activeCV?.skills
              ?.filter((s) => !keywords.some((k) => k.toLowerCase() === s.toLowerCase()))
              .slice(0, 3)
              .map((s) => (
                <button
                  key={s}
                  onClick={() => saveKeywords([...keywords, s])}
                  className="border border-dashed border-indigo-300 text-indigo-400 text-sm px-3 py-1 rounded-full hover:border-indigo-500 hover:text-indigo-600 transition-colors"
                >
                  + {s}
                </button>
              ))}

            {addingKw ? (
              <div className="flex items-center gap-1">
                <input
                  autoFocus
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") addKeyword(); if (e.key === "Escape") setAddingKw(false); }}
                  placeholder="Nueva keyword..."
                  className="border border-indigo-300 rounded-full px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400 w-40"
                />
                <button onClick={addKeyword} className="text-xs text-indigo-600 font-medium hover:underline">OK</button>
                <button onClick={() => setAddingKw(false)} className="text-xs text-gray-400 hover:underline">×</button>
              </div>
            ) : (
              <button
                onClick={() => setAddingKw(true)}
                className="border border-dashed border-gray-300 text-gray-400 text-sm px-3 py-1 rounded-full hover:border-gray-400 hover:text-gray-500 transition-colors"
              >
                + Agregar
              </button>
            )}
          </div>
        </div>

        {/* Portales */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900">Portales activos</h3>
          <p className="text-xs text-gray-400 mt-0.5 mb-3">Selecciona de qué portales recibir vacantes</p>
          <div className="grid grid-cols-3 gap-2">
            {PORTALS.map(({ key, label, color }) => (
              <div key={key} className="flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                  <span className="text-sm text-gray-700">{label}</span>
                </div>
                <input type="checkbox" checked={activePortals.includes(key)} onChange={() => togglePortal(key)} style={{ accentColor: color }} />
              </div>
            ))}
          </div>
        </div>

        {/* Salario mínimo */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900">Salario mínimo</h3>
          <p className="text-xs text-gray-400 mt-0.5">Solo mostrar vacantes mayor a:</p>
          <p className="text-2xl font-bold text-indigo-600 mt-2">${minSalary}k MXN</p>
          <input
            type="range" min={30} max={120} step={5} value={minSalary}
            onChange={(e) => setMinSalary(Number(e.target.value))}
            className="w-full mt-3 accent-indigo-600"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>$30k</span><span>$120k</span>
          </div>
        </div>

        {/* Frecuencia */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900">Frecuencia de sync</h3>
          <p className="text-xs text-gray-400 mt-0.5 mb-3">Cada cuánto monitoreamos los portales</p>
          <div className="flex gap-2">
            {SYNC_OPTIONS.map((opt) => (
              <button
                key={opt}
                onClick={() => setSyncFreq(opt)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  syncFreq === opt ? "bg-indigo-600 text-white" : "border border-gray-200 text-gray-600 bg-white hover:bg-gray-50"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
