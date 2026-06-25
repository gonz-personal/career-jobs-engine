"use client";

import { useEffect, useState } from "react";
import { useCVStore } from "@/store/cvStore";

interface SalaryStats {
  avgSalary: number;
  minSalary: number;
  maxSalary: number;
  byModality: { modality: string; count: number; avg: number }[];
  byRole: { name: string; avg: number; count: number }[];
  total: number;
  noData?: boolean;
}

const MODALITY_LABEL: Record<string, string> = { remoto: "Remoto", hibrido: "Híbrido", presencial: "Presencial" };
const MODALITY_COLOR: Record<string, string> = { remoto: "bg-green-500", hibrido: "bg-amber-500", presencial: "bg-gray-400" };

export default function SalariosPage() {
  const { mode, activeCV } = useCVStore();
  const [data, setData] = useState<SalaryStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (mode === "personalized" && activeCV) params.set("cvId", activeCV.id);
    fetch(`/api/stats/salaries?${params}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, [mode, activeCV]);

  const subtitle = mode === "personalized" && activeCV
    ? `Basado en vacantes que coinciden con tu CV · ${activeCV.candidateName ?? activeCV.fileName}`
    : "Todos los roles activos en México";

  if (loading) {
    return (
      <div className="p-6 h-full flex items-center justify-center text-sm text-gray-400">
        Calculando datos salariales...
      </div>
    );
  }

  if (!data || data.noData) {
    return (
      <div className="p-6 overflow-auto h-full">
        <h1 className="text-2xl font-bold text-gray-900">Inteligencia de mercado</h1>
        <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
        <div className="mt-10 text-center text-gray-400 text-sm">
          <p>Sin datos salariales disponibles para tu perfil actual.</p>
          <p className="mt-1 text-xs">Los datos aparecerán cuando el scraper encuentre vacantes con salario publicado.</p>
        </div>
      </div>
    );
  }

  const maxBar = Math.max(...data.byModality.map((m) => m.avg), 1);

  return (
    <div className="p-6 overflow-auto h-full">
      <h1 className="text-2xl font-bold text-gray-900">Inteligencia de mercado</h1>
      <p className="text-sm text-gray-500 mt-1">{subtitle}</p>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4 mt-6">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-sm text-gray-500">Salario promedio</p>
          <p className="text-4xl font-bold text-gray-900 mt-2">
            ${(data.avgSalary / 1000).toFixed(0)}k
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Rango: ${(data.minSalary / 1000).toFixed(0)}k – ${(data.maxSalary / 1000).toFixed(0)}k
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-sm text-gray-500">Vacantes con salario</p>
          <p className="text-4xl font-bold text-gray-900 mt-2">{data.total}</p>
          <p className="text-xs text-gray-400 mt-1">Con salario publicado</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-sm text-gray-500">Mejor modalidad</p>
          <p className="text-4xl font-bold text-gray-900 mt-2">
            {data.byModality.length > 0
              ? MODALITY_LABEL[data.byModality.sort((a, b) => b.avg - a.avg)[0].modality] ?? "—"
              : "—"}
          </p>
          <p className="text-xs text-gray-400 mt-1">Mayor salario promedio</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4">
        {/* Salario por rol */}
        {data.byRole.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900">Salario por tipo de rol</h3>
            <p className="text-xs text-gray-400 mt-0.5 mb-5">Promedio mensual MXN · vacantes activas</p>
            {data.byRole.map(({ name, avg, count }) => {
              const maxAvg = Math.max(...data.byRole.map((r) => r.avg), 1);
              const pct = (avg / maxAvg) * 100;
              return (
                <div key={name} className="mb-4 last:mb-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-700 truncate flex-1 mr-2">{name}</span>
                    <span className="text-sm font-semibold text-indigo-600 flex-shrink-0">
                      ${(avg / 1000).toFixed(0)}k
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full">
                    <div
                      className="h-full bg-indigo-400 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{count} vacante{count !== 1 ? "s" : ""}</p>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-col gap-4">
          {/* Por modalidad */}
          {data.byModality.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Por modalidad</h3>
              {data.byModality.map(({ modality, avg, count }) => (
                <div key={modality} className="flex items-center gap-3 mb-2.5 last:mb-0">
                  <span className="text-sm text-gray-700 w-22 flex-shrink-0">
                    {MODALITY_LABEL[modality] ?? modality}
                  </span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full">
                    <div
                      className={`h-full rounded-full ${MODALITY_COLOR[modality] ?? "bg-gray-400"} transition-all duration-500`}
                      style={{ width: `${(avg / maxBar) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-900 w-14 text-right">
                    ${(avg / 1000).toFixed(0)}k
                  </span>
                  <span className="text-xs text-gray-400 w-8 text-right">{count}</span>
                </div>
              ))}
            </div>
          )}

          {/* Sin datos suficientes */}
          {data.byModality.length === 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center justify-center text-sm text-gray-400">
              Sin datos por modalidad aún
            </div>
          )}

          {/* Info card */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5">
            <p className="text-sm font-semibold text-indigo-800">¿Por qué pocos datos?</p>
            <p className="text-xs text-indigo-600 mt-1 leading-relaxed">
              Solo se muestran vacantes con salario publicado. Muchos portales ocultan el salario.
              Los datos crecen conforme el scraper encuentra más vacantes con tu perfil.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
