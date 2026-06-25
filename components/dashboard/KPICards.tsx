"use client";

import { Briefcase, Globe, TrendingUp, Target } from "lucide-react";
import { useCVStore } from "@/store/cvStore";

interface KPICardsProps {
  totalActiveJobs: number;
  newToday: number;
  avgSalary: number;
  activePortals: number;
  avgCompatScore?: number;
}

export function KPICards({ totalActiveJobs, newToday, avgSalary, activePortals, avgCompatScore }: KPICardsProps) {
  const { mode } = useCVStore();

  return (
    <div className="grid grid-cols-3 gap-3">
      {/* Vacantes activas */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <Briefcase size={24} className="text-indigo-600" />
        <p className="text-4xl font-bold text-gray-900 mt-2">{totalActiveJobs}</p>
        <p className="text-sm text-gray-500 mt-0.5">Vacantes activas</p>
        <p className="text-xs font-medium text-green-600 mt-1.5">+{newToday} nuevas hoy</p>
      </div>

      {/* Card central: portales (general) o compatibilidad (personalizado) */}
      {mode === "personalized" ? (
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <Target size={24} className="text-green-600" />
          <p className="text-4xl font-bold text-gray-900 mt-2">{avgCompatScore ?? 0}%</p>
          <p className="text-sm text-gray-500 mt-0.5">Compatibilidad promedio</p>
          <p className="text-xs font-medium text-green-600 mt-1.5">+5% esta semana</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <Globe size={24} className="text-green-600" />
          <p className="text-4xl font-bold text-gray-900 mt-2">{activePortals}</p>
          <p className="text-sm text-gray-500 mt-0.5">Portales monitoreados</p>
          <p className="text-xs font-medium text-gray-400 mt-1.5">Sync hace 8 min</p>
        </div>
      )}

      {/* Salario promedio */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <TrendingUp size={24} className="text-amber-500" />
        <p className="text-4xl font-bold text-gray-900 mt-2">
          ${(avgSalary / 1000).toFixed(0)}k
        </p>
        <p className="text-sm text-gray-500 mt-0.5">Salario promedio</p>
        <p className="text-xs font-medium text-green-600 mt-1.5">+$3k vs mes ant.</p>
      </div>
    </div>
  );
}
