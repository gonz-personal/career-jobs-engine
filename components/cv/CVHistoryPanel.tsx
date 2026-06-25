"use client";

import { useEffect, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { useCVStore } from "@/store/cvStore";
import type { CVProfile } from "@/types";

interface CVHistoryPanelProps {
  onUpload: () => void;
}

export function CVHistoryPanel({ onUpload }: CVHistoryPanelProps) {
  const { cvList, setCVList, setActiveCV, activeCV } = useCVStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/cv/list")
      .then((r) => r.json())
      .then(setCVList);
  }, [setCVList]);

  async function activate(cv: CVProfile) {
    setLoading(true);
    const res = await fetch("/api/cv/activate", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cvId: cv.id }),
    });
    const updated = await res.json();
    setActiveCV(updated);
    const listRes = await fetch("/api/cv/list");
    setCVList(await listRes.json());
    setLoading(false);
  }

  async function deleteCV(cv: CVProfile) {
    await fetch(`/api/cv/${cv.id}`, { method: "DELETE" });
    if (activeCV?.id === cv.id) setActiveCV(null);
    const listRes = await fetch("/api/cv/list");
    setCVList(await listRes.json());
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 w-[320px]">
      <button
        onClick={onUpload}
        className="w-full flex items-center justify-center gap-2 border border-dashed border-indigo-200 text-indigo-600 rounded-lg py-2.5 text-sm font-medium hover:bg-indigo-50 transition-colors mb-4"
      >
        <Upload size={14} />
        + Subir nuevo CV
      </button>

      <div className="flex flex-col gap-2">
        {cvList.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-4">No tienes CVs guardados</p>
        )}
        {cvList.map((cv) => (
          <div
            key={cv.id}
            className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
              cv.isActive ? "border-green-200 bg-green-50" : "border-gray-100 hover:bg-gray-50 cursor-pointer"
            }`}
            onClick={() => !cv.isActive && !loading && activate(cv)}
          >
            <div className="mt-0.5 flex-shrink-0">
              {cv.isActive ? (
                <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
              ) : (
                <span className="w-3 h-3 rounded-full border-2 border-gray-300 inline-block" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-medium text-gray-900 truncate">{cv.fileName}</p>
                {cv.isActive && (
                  <span className="text-[10px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full flex-shrink-0">
                    ACTIVO
                  </span>
                )}
              </div>
              {cv.skills.length > 0 && (
                <p className="text-xs text-gray-500 mt-0.5 truncate">
                  {cv.skills.slice(0, 4).join(", ")}
                </p>
              )}
              <p className="text-xs text-gray-400 mt-0.5">
                {cv.yearsOfExperience} años · {cv.level} · {new Date(cv.createdAt).toLocaleDateString("es-MX")}
              </p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); deleteCV(cv); }}
              className="text-gray-300 hover:text-red-400 transition-colors flex-shrink-0"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
