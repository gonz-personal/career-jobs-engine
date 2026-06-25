"use client";

import { Bell, Search, Upload } from "lucide-react";
import { useSession } from "next-auth/react";
import { useCVStore } from "@/store/cvStore";
import { useFilterStore } from "@/store/filterStore";

interface TopbarProps {
  onUploadCV?: () => void;
}

export function Topbar({ onUploadCV }: TopbarProps) {
  const { data: session } = useSession();
  const { mode, activeCV, setActiveCV } = useCVStore();
  const { search, setSearch, modality, setModality, dateFilter, setDateFilter } = useFilterStore();

  const initials = session?.user?.name
    ?.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase() ?? "U";

  const shortFileName =
    activeCV?.fileName && activeCV.fileName.length > 18
      ? activeCV.fileName.slice(0, 18) + "..."
      : activeCV?.fileName;

  async function handleDeactivate() {
    await fetch("/api/cv/deactivate", { method: "PATCH" });
    setActiveCV(null);
  }

  const pillBase = "rounded-full px-3 py-1 text-xs transition-colors";
  const pillActive = `${pillBase} bg-indigo-600 text-white`;
  const pillInactive = `${pillBase} border border-gray-200 bg-white text-gray-600 hover:bg-gray-50`;

  return (
    <header className="h-[52px] bg-white border-b border-gray-200 flex items-center px-4 gap-3 flex-shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 mr-2 flex-shrink-0">
        <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
          <span className="text-white text-[10px] font-bold">&lt;/&gt;</span>
        </div>
        <span className="text-gray-900 text-sm">
          <span className="font-semibold">Front-end </span>
          <span className="font-bold">Jobs MX</span>
        </span>
      </div>

      {/* Search */}
      <div className="relative flex-1 max-w-[280px]">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar vacante, empresa o skill..."
          className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-8 pr-3 py-1.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-300"
        />
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setModality(modality === "remoto" ? null : "remoto")}
          className={modality === "remoto" ? pillActive : pillInactive}
        >
          Remoto
        </button>
        <button
          onClick={() => setModality(modality === "hibrido" ? null : "hibrido")}
          className={modality === "hibrido" ? pillActive : pillInactive}
        >
          Híbrido
        </button>
        <button
          onClick={() => setDateFilter(dateFilter === "24h" ? null : "24h")}
          className={dateFilter === "24h" ? pillActive : pillInactive}
        >
          Últimas 24h
        </button>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {mode === "personalized" && activeCV ? (
          <span className="flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-700 text-xs rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
            {shortFileName}
            <button onClick={handleDeactivate} className="ml-1 hover:text-green-900 transition-colors" aria-label="Desactivar CV">×</button>
          </span>
        ) : (
          <button
            onClick={onUploadCV}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
          >
            <Upload size={14} />
            Subir CV
          </button>
        )}

        <button className="relative p-1.5 text-gray-500 hover:text-gray-700 transition-colors">
          <Bell size={18} />
          <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">2</span>
        </button>

        <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
          {session?.user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={session.user.image} alt="avatar" className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <span className="text-white text-xs font-bold">{initials}</span>
          )}
        </div>
      </div>
    </header>
  );
}
