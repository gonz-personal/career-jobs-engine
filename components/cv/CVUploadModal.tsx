"use client";

import { useState, useRef, useCallback } from "react";
import { X, Upload, FileText, CheckCircle } from "lucide-react";
import { useCVStore } from "@/store/cvStore";
import type { CVProfile } from "@/types";

interface CVUploadModalProps {
  onClose: () => void;
  latestCV?: CVProfile | null;
}

const ANALYSIS_STEPS = [
  "Leyendo tu CV...",
  "Identificando tus skills con IA...",
  "Buscando vacantes relacionadas a tu perfil...",
];

const MARKET_SKILLS = [
  "React", "TypeScript", "Next.js", "Vue", "Node.js",
  "GraphQL", "AWS", "Tailwind", "Nuxt", "Docker",
];

export function CVUploadModal({ onClose, latestCV }: CVUploadModalProps) {
  const [step, setStep] = useState<"upload" | "analyzing" | "result">("upload");
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [result, setResult] = useState<(CVProfile & { scrapeKeywords?: string[] }) | null>(null);
const fileInputRef = useRef<HTMLInputElement>(null);
  const { setActiveCV, setCVList } = useCVStore();

  async function handleFile(file: File) {
    setStep("analyzing");

    // Animate progress
    let prog = 0;
    const interval = setInterval(() => {
      prog += Math.random() * 12;
      if (prog >= 95) { clearInterval(interval); prog = 95; }
      setProgress(Math.min(Math.round(prog), 95));
    }, 300);

    const stepInterval = setInterval(() => {
      setStepIndex((i) => (i + 1) % ANALYSIS_STEPS.length);
    }, 2000);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/cv/upload", { method: "POST", body: formData });
      const cv = await res.json();
      clearInterval(interval);
      clearInterval(stepInterval);
      setProgress(100);
      setTimeout(() => {
        setResult(cv);
        setStep("result");
      }, 400);
    } catch {
      clearInterval(interval);
      clearInterval(stepInterval);
      alert("Error al analizar el CV. Intenta de nuevo.");
      setStep("upload");
    }
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  async function activate() {
    if (!result) return;
    const res = await fetch("/api/cv/activate", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cvId: result.id }),
    });
    const cv = await res.json();
    setActiveCV(cv);
    const listRes = await fetch("/api/cv/list");
    setCVList(await listRes.json());
    // Give scraper a moment to start saving jobs before the dashboard re-fetches
    await new Promise((r) => setTimeout(r, 2000));
    onClose();
  }

  async function saveWithoutActivate() {
    if (!result) return;
    const listRes = await fetch("/api/cv/list");
    setCVList(await listRes.json());
    onClose();
  }

  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-white rounded-2xl p-8 w-[460px] relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
          <X size={20} />
        </button>

        {/* STEP 1 — Upload */}
        {step === "upload" && (
          <>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Sube tu CV</h2>

<div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer ${
                dragging ? "border-indigo-300 bg-indigo-50" : "border-gray-200 hover:border-indigo-300 hover:bg-indigo-50"
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={32} className="mx-auto text-gray-400 mb-3" />
              <p className="text-sm font-medium text-gray-700">Arrastra tu CV aquí</p>
              <p className="text-xs text-gray-400 mt-1">PDF, DOCX · Máx. 5 MB</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </div>

            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400">o</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl text-sm transition-colors"
            >
              Seleccionar archivo
            </button>
            {latestCV && (
              <button
                onClick={async () => {
                  const res = await fetch("/api/cv/activate", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ cvId: latestCV.id }),
                  });
                  const cv = await res.json();
                  setActiveCV(cv);
                  const listRes = await fetch("/api/cv/list");
                  setCVList(await listRes.json());
                  onClose();
                }}
                className="w-full border border-gray-200 text-gray-600 py-3 rounded-xl text-sm mt-2 hover:bg-gray-50 transition-colors truncate px-4"
              >
                Usar CV anterior: <span className="font-medium text-gray-800">{latestCV.candidateName ?? latestCV.fileName}</span>
              </button>
            )}
          </>
        )}

        {/* STEP 2 — Analyzing */}
        {step === "analyzing" && (
          <div className="text-center">
            <svg width="80" height="80" className="mx-auto" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="36" fill="none" stroke="#E5E7EB" strokeWidth="6" />
              <circle
                cx="40" cy="40" r="36" fill="none"
                stroke={progress < 60 ? "#4F46E5" : "#10B981"}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 40 40)"
                style={{ transition: "stroke-dashoffset 0.3s ease, stroke 0.5s ease" }}
              />
              <text x="40" y="45" textAnchor="middle" className="text-lg font-bold" fill="#4F46E5" fontSize="14" fontWeight="bold">
                {progress}%
              </text>
            </svg>

            <h2 className="text-xl font-bold text-gray-900 mt-6">Analizando tu CV</h2>
            <p className="text-sm text-gray-500 mt-1">{ANALYSIS_STEPS[stepIndex]}</p>

            <div className="h-1.5 bg-gray-100 rounded-full mt-6 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-green-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mt-6 text-left">Skills detectados</p>
            <div className="bg-red-50 rounded-lg p-3 flex items-center gap-3 mt-2">
              <FileText size={16} className="text-red-500 flex-shrink-0" />
              <span className="text-sm text-gray-700 truncate flex-1">Procesando CV...</span>
              <span className="text-xs text-gray-400">Procesando...</span>
            </div>
          </div>
        )}

        {/* STEP 3 — Result */}
        {step === "result" && result && (
          <>
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle size={20} className="text-green-500" />
              <h2 className="text-xl font-bold text-gray-900">{result.candidateName ?? "CV analizado"}</h2>
            </div>
            <p className="text-sm text-gray-500 mb-5">
              {result.yearsOfExperience} años de experiencia · Nivel{" "}
              <span className="font-semibold capitalize">{result.level}</span>
            </p>

            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Skills encontradas</p>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {(result.skills ?? []).map((skill) => (
                <span key={skill} className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center gap-1 font-medium">
                  ✓ {skill}
                </span>
              ))}
            </div>

            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Oportunidades de mejora</p>
            <div className="flex flex-wrap gap-1.5 mb-6">
              {MARKET_SKILLS.filter((s) => !(result.skills ?? []).map((x) => x.toLowerCase()).includes(s.toLowerCase()))
                .slice(0, 5)
                .map((skill) => (
                  <span key={skill} className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded-full font-medium">
                    {skill}
                  </span>
                ))}
            </div>

            {(result.roles ?? []).length > 0 && (
              <p className="text-xs text-gray-500 mb-3">
                Roles: {(result.roles ?? []).join(" · ")}
              </p>
            )}

            {(result.scrapeKeywords ?? []).length > 0 && (
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 mb-5">
                <p className="text-xs font-medium text-indigo-700 mb-1.5">Buscando vacantes con estas keywords:</p>
                <div className="flex flex-wrap gap-1">
                  {result.scrapeKeywords!.map((kw) => (
                    <span key={kw} className="bg-indigo-100 text-indigo-600 text-xs px-2 py-0.5 rounded-full">{kw}</span>
                  ))}
                </div>
                <p className="text-[11px] text-indigo-400 mt-2">Las vacantes se actualizarán en unos segundos al activar tu CV.</p>
              </div>
            )}

            <button onClick={activate} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl text-sm transition-colors">
              Activar este CV
            </button>
            <button onClick={saveWithoutActivate} className="w-full border border-gray-200 text-gray-600 py-3 rounded-xl text-sm mt-2 hover:bg-gray-50 transition-colors">
              Guardar sin activar
            </button>
          </>
        )}
      </div>
    </div>
  );
}
