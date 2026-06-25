"use client";

import { useEffect, useState, useCallback } from "react";
import { KPICards } from "./KPICards";
import { JobList } from "./JobList";
import { ModeBanner } from "./ModeBanner";
import { DashboardAside } from "./DashboardAside";
import { CVUploadModal } from "@/components/cv/CVUploadModal";
import { useCVStore } from "@/store/cvStore";

interface GeneralStats {
  totalActiveJobs: number;
  newToday: number;
  avgSalary: number;
  activePortals: number;
}

export function DashboardClient() {
  const [stats, setStats] = useState<GeneralStats | null>(null);
  const [avgCompatScore, setAvgCompatScore] = useState<number | undefined>();
  const [uploadOpen, setUploadOpen] = useState(false);
  const { mode, activeCV, cvList } = useCVStore();

  const fetchStats = useCallback(async () => {
    const params = new URLSearchParams();
    if (mode === "personalized" && activeCV) params.set("cvId", activeCV.id);
    const res = await fetch(`/api/stats/general?${params}`);
    setStats(await res.json());
  }, [mode, activeCV]);

  // Recalculate compat score when CV changes
  useEffect(() => {
    if (mode !== "personalized" || !activeCV) {
      setAvgCompatScore(undefined);
      return;
    }
    fetch(`/api/jobs?cvId=${activeCV.id}&limit=50`)
      .then((r) => r.json())
      .then((jobs) => {
        const scores = jobs.map((j: { compatScore?: number }) => j.compatScore ?? 0);
        const avg = scores.length ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length) : 0;
        setAvgCompatScore(avg);
      });
  }, [mode, activeCV]);

  useEffect(() => { fetchStats(); }, [fetchStats, mode, activeCV]);

  // Restore active CV from DB on mount
  const { setActiveCV, setCVList } = useCVStore();
  useEffect(() => {
    fetch("/api/cv/list")
      .then((r) => r.json())
      .then((list) => {
        setCVList(list);
        const active = list.find((cv: { isActive: boolean }) => cv.isActive);
        if (active) setActiveCV(active);
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sortedCVs = [...cvList].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const latestCV = sortedCVs.length > 0 ? sortedCVs[sortedCVs.length - 1] : null;

  return (
    <div className="flex h-full">
      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-4xl">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          {mode === "personalized" && activeCV ? (
            <p className="text-sm text-gray-500 mt-0.5">
              Buscando: <span className="font-medium text-indigo-600">
                {(activeCV.roles ?? []).slice(0, 2).join(" · ") || activeCV.candidateName || activeCV.fileName}
              </span>
              {(activeCV.skills ?? []).length > 0 && (
                <span className="text-gray-400"> · {(activeCV.skills ?? []).slice(0, 4).join(", ")}</span>
              )}
            </p>
          ) : (
            <p className="text-sm text-gray-500 mt-0.5">
              Vacantes en México ·{" "}
              {new Date().toLocaleDateString("es-MX", { month: "long", year: "numeric" })}
            </p>
          )}

          <div className="mt-5">
            <ModeBanner onUploadCV={() => setUploadOpen(true)} />

            {stats && (
              <KPICards
                totalActiveJobs={stats.totalActiveJobs}
                newToday={stats.newToday}
                avgSalary={stats.avgSalary}
                activePortals={stats.activePortals}
                avgCompatScore={avgCompatScore}
              />
            )}

            <div className="mt-4">
              <JobList />
            </div>
          </div>
        </div>
      </div>

      <DashboardAside />

      {uploadOpen && (
        <CVUploadModal
          onClose={() => setUploadOpen(false)}
          latestCV={latestCV}
        />
      )}
    </div>
  );
}
