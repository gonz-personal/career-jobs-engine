"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle, AlertTriangle, TrendingUp } from "lucide-react";
import type { Job } from "@/types";

const PIPELINE = [
  { label: "Por aplicar", count: 14, color: "#6B7280" },
  { label: "Aplicado", count: 8, color: "#3B82F6" },
  { label: "En proceso", count: 4, color: "#8B5CF6" },
  { label: "Entrevista", count: 2, color: "#F59E0B" },
  { label: "Oferta", count: 1, color: "#10B981" },
];

const ALERTS = [
  { icon: CheckCircle, color: "text-green-500", text: "3 vacantes con +90% de compatibilidad", time: "hace 5 min" },
  { icon: AlertTriangle, color: "text-amber-500", text: "Vacante en Clip expira en 2 días", time: "hace 1h" },
  { icon: TrendingUp, color: "text-blue-500", text: "Next.js es la skill #1 más demandada", time: "hace 3h" },
];

export function DashboardAside() {
  const [featured, setFeatured] = useState<Job | null>(null);

  useEffect(() => {
    fetch("/api/jobs?limit=50")
      .then((r) => r.json())
      .then((jobs: Job[]) => {
        const top = jobs.reduce((best: Job | null, j) =>
          !best || (j.salaryMax ?? 0) > (best.salaryMax ?? 0) ? j : best, null);
        setFeatured(top);
      });
  }, []);

  return (
    <aside className="w-[220px] border-l border-gray-200 bg-white p-4 flex flex-col gap-6 flex-shrink-0 overflow-auto">
      {/* Pipeline */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold text-gray-900">Pipeline</h3>
          <Link href="/aplicaciones" className="text-xs text-indigo-600 hover:underline">Ver todo</Link>
        </div>
        <div className="flex flex-col gap-0">
          {PIPELINE.map(({ label, count, color }) => (
            <div key={label} className="flex items-center gap-2 py-1.5">
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
              <span className="text-sm text-gray-700 flex-1">{label}</span>
              <span className="text-sm font-semibold text-gray-900">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Alertas */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-2">Alertas recientes</h3>
        <div className="flex flex-col gap-0">
          {ALERTS.map(({ icon: Icon, color, text, time }, i) => (
            <div key={i} className="flex gap-2 py-2 border-b border-gray-50 last:border-0">
              <Icon size={16} className={`${color} flex-shrink-0 mt-0.5`} />
              <div>
                <p className="text-xs text-gray-700 leading-relaxed">{text}</p>
                <p className="text-xs text-gray-400 mt-0.5">{time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Vacante destacada */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-2">Vacante destacada</h3>
        {featured ? (
          <a
            href={featured.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block border-l-4 border-indigo-500 bg-indigo-50 rounded-lg p-3 hover:bg-indigo-100 transition-colors cursor-pointer"
          >
            <p className="text-xs font-semibold text-gray-900">{featured.title}</p>
            <p className="text-xs text-gray-500 mt-0.5">{featured.company} · {featured.modality}</p>
            {featured.salaryMax && (
              <p className="text-xs font-bold text-indigo-600 mt-1">
                ${(featured.salaryMin ?? 0) / 1000}k – ${featured.salaryMax / 1000}k
              </p>
            )}
          </a>
        ) : (
          <div className="border-l-4 border-indigo-500 bg-indigo-50 rounded-lg p-3">
            <p className="text-xs text-gray-400">Cargando...</p>
          </div>
        )}
      </div>
    </aside>
  );
}
