"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { JobCard } from "./JobCard";
import { useCVStore } from "@/store/cvStore";
import { useFilterStore } from "@/store/filterStore";
import type { Job } from "@/types";

export function JobList() {
  const { mode, activeCV } = useCVStore();
  const { search, modality, dateFilter } = useFilterStore();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchJobs = useCallback(() => {
    const params = new URLSearchParams({ limit: "20" });
    if (modality) params.set("modality", modality);
    if (mode === "personalized" && activeCV) {
      params.set("cvId", activeCV.id);
      params.set("sortBy", "compatScore");
    }
    return fetch(`/api/jobs?${params}`)
      .then((r) => r.json())
      .then((data: Job[]) => {
        let filtered = data;
        if (search) {
          const q = search.toLowerCase();
          filtered = filtered.filter(
            (j) =>
              j.title.toLowerCase().includes(q) ||
              j.company.toLowerCase().includes(q) ||
              j.techStack.some((t) => t.toLowerCase().includes(q))
          );
        }
        if (dateFilter === "24h") {
          const yesterday = Date.now() - 86400000;
          filtered = filtered.filter((j) => new Date(j.publishedAt).getTime() >= yesterday);
        }
        setJobs(filtered);
        setLoading(false);
      });
  }, [mode, activeCV, modality, dateFilter, search]);

  useEffect(() => {
    setLoading(true);
    fetchJobs();

    // Poll for newly scraped jobs for 30s after a CV is activated
    if (mode === "personalized" && activeCV) {
      const polls = [5000, 10000, 20000, 30000];
      const timers = polls.map((ms) => setTimeout(() => fetchJobs(), ms));
      return () => timers.forEach(clearTimeout);
    }
  }, [mode, activeCV, modality, dateFilter, search]);

  async function handleRefresh() {
    if (!activeCV || refreshing) return;
    setRefreshing(true);
    await fetch("/api/jobs/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cvId: activeCV.id }),
    });
    await fetchJobs();
    setRefreshing(false);
  }

  const subtitle =
    mode === "personalized"
      ? "ordenadas por compatibilidad con tu CV"
      : "ordenadas por fecha de publicación";

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Top vacantes</h2>
          <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          {mode === "personalized" && activeCV && (
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              title="Buscar nuevas vacantes para tu CV"
              className="text-gray-400 hover:text-indigo-600 transition-colors disabled:opacity-40"
            >
              <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
            </button>
          )}
          <Link href="/vacantes" className="text-xs text-indigo-600 font-medium hover:underline">
            Ver todas →
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-gray-400">Cargando vacantes...</div>
      ) : jobs.length === 0 && mode === "personalized" ? (
        <div className="p-8 text-center">
          <p className="text-sm font-medium text-gray-700">Sin vacantes para tu perfil</p>
          <p className="text-xs text-gray-400 mt-1">
            No encontramos vacantes que coincidan con las skills de tu CV activo.
            Los portales se están buscando en segundo plano — regresa en unos minutos.
          </p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm font-medium text-gray-700">Sin vacantes disponibles</p>
          <p className="text-xs text-gray-400 mt-1">Sube tu CV para que busquemos vacantes personalizadas para ti.</p>
        </div>
      ) : (
        jobs.map((job) => <JobCard key={job.id} job={job} />)
      )}
    </div>
  );
}
