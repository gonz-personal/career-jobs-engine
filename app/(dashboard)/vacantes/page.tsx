"use client";

import { useEffect, useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCVStore } from "@/store/cvStore";
import { useFilterStore } from "@/store/filterStore";
import { JobCard } from "@/components/dashboard/JobCard";
import type { Job } from "@/types";

const PORTALS = ["linkedin", "occ", "indeed", "hireline", "computrabajo", "bumeran", "ia"];
const PORTAL_COLORS: Record<string, string> = {
  linkedin: "#0077B5", occ: "#F97316", indeed: "#003A9B",
  hireline: "#8B5CF6", computrabajo: "#22C55E", bumeran: "#06B6D4", ia: "#7C3AED",
};
const PORTAL_LABELS: Record<string, string> = {
  ia: "✦ IA",
};
const PAGE_SIZE = 10;

export default function VacantesPage() {
  const { mode, activeCV } = useCVStore();
  const { search, modality: topbarModality, dateFilter } = useFilterStore();

  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  // Local filters
  const [modalityFilter, setModalityFilter] = useState<string | null>(null);
  const [compatFilter, setCompatFilter] = useState<number | null>(null);
  const [selectedPortals, setSelectedPortals] = useState<string[]>(PORTALS);

  // Fetch ALL jobs once with compat scores if CV is active
  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: "500" });
    if (mode === "personalized" && activeCV) {
      params.set("cvId", activeCV.id);
      params.set("sortBy", "compatScore");
    }
    fetch(`/api/jobs?${params}`)
      .then((r) => r.json())
      .then((data: Job[]) => { setAllJobs(data); setLoading(false); });
  }, [mode, activeCV]);

  // Combined modality: local filter takes priority over topbar
  const activeModality = modalityFilter ?? topbarModality ?? null;

  const filtered = useMemo(() => {
    return allJobs.filter((j) => {
      if (!selectedPortals.includes(j.portal)) return false;
      if (activeModality && j.modality !== activeModality) return false;
      if (compatFilter && (j.compatScore ?? 0) < compatFilter) return false;
      if (dateFilter === "24h" && Date.now() - new Date(j.publishedAt).getTime() > 86400000) return false;
      if (search) {
        const q = search.toLowerCase();
        if (
          !j.title.toLowerCase().includes(q) &&
          !j.company.toLowerCase().includes(q) &&
          !j.techStack.some((t) => t.toLowerCase().includes(q))
        ) return false;
      }
      return true;
    });
  }, [allJobs, selectedPortals, activeModality, compatFilter, dateFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const hasActiveFilters = activeModality || compatFilter || selectedPortals.length < PORTALS.length;

  const clearFilters = () => {
    setModalityFilter(null);
    setCompatFilter(null);
    setSelectedPortals(PORTALS);
    setPage(1);
  };

  const togglePortal = (p: string) => {
    setPage(1);
    setSelectedPortals((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const setMod = (val: string) => {
    setPage(1);
    setModalityFilter((prev) => prev === val ? null : val);
  };

  const setCompat = (val: number | null) => {
    setPage(1);
    setCompatFilter((prev) => prev === val ? null : val);
  };

  const modalityBtn = (val: string, label: string, activeClass: string) => (
    <button
      key={val}
      onClick={() => setMod(val)}
      className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
        activeModality === val ? activeClass : "border border-gray-200 text-gray-600 bg-white hover:bg-gray-50"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex h-full">
      {/* Filters sidebar */}
      <aside className="w-[180px] border-r border-gray-200 p-4 flex-shrink-0 overflow-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">Filtros</h2>
          {hasActiveFilters && (
            <button onClick={clearFilters} className="text-xs text-indigo-600 hover:underline flex items-center gap-0.5">
              <X size={11} /> Limpiar
            </button>
          )}
        </div>

        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Modalidad</p>
        <div className="flex flex-col gap-1.5 mb-5">
          {modalityBtn("remoto", "Remoto", "bg-green-500 text-white")}
          {modalityBtn("hibrido", "Híbrido", "bg-amber-500 text-white")}
          {modalityBtn("presencial", "Presencial", "bg-gray-700 text-white")}
        </div>

        {mode === "personalized" && (
          <>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Compatibilidad</p>
            <div className="flex flex-col gap-1.5 mb-5">
              {([null, 60, 70, 80] as (number | null)[]).map((val) => (
                <button
                  key={val ?? "all"}
                  onClick={() => setCompat(val)}
                  className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                    compatFilter === val ? "bg-indigo-600 text-white" : "border border-gray-200 text-gray-600 bg-white hover:bg-gray-50"
                  }`}
                >
                  {val ? `${val}%+` : "Todos"}
                </button>
              ))}
            </div>
          </>
        )}

        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Portal</p>
        <div className="flex flex-col gap-2">
          {PORTALS.map((p) => (
            <div key={p} className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: PORTAL_COLORS[p] }} />
                <span className="text-sm text-gray-700 capitalize">{PORTAL_LABELS[p] ?? p}</span>
              </div>
              <input
                type="checkbox"
                checked={selectedPortals.includes(p)}
                onChange={() => togglePortal(p)}
                className="accent-indigo-600"
              />
            </div>
          ))}
        </div>
      </aside>

      {/* Main list */}
      <div className="flex-1 p-6 overflow-auto">
        <h1 className="text-2xl font-bold text-gray-900">
          {mode === "personalized" && activeCV
            ? `Vacantes · ${(activeCV.roles ?? []).slice(0, 1).join("") || activeCV.candidateName || "Tu perfil"}`
            : "Todas las vacantes"}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {loading
            ? "Cargando..."
            : mode === "personalized" && activeCV
              ? `${filtered.length} vacante${filtered.length !== 1 ? "s" : ""} · ${(activeCV.roles ?? []).slice(0, 2).join(", ") || activeCV.candidateName || "Tu perfil"} · México`
              : `${filtered.length} vacante${filtered.length !== 1 ? "s" : ""} · México`}
          {hasActiveFilters && !loading && (
            <span className="ml-2 text-indigo-500 text-xs">· filtros activos</span>
          )}
        </p>

        <div className="mt-5 bg-white border border-gray-200 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-gray-400">Cargando vacantes...</div>
          ) : paginated.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-gray-500">No hay vacantes con estos filtros.</p>
              <button onClick={clearFilters} className="text-xs text-indigo-600 mt-2 hover:underline">
                Limpiar filtros
              </button>
            </div>
          ) : (
            paginated.map((job) => <JobCard key={job.id} job={job} />)
          )}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-gray-500">
              Mostrando {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const p = totalPages <= 7 ? i + 1 : Math.max(1, Math.min(totalPages - 6, page - 3)) + i;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      page === p ? "bg-indigo-600 text-white" : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
