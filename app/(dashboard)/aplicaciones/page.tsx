"use client";

import { useEffect, useState, useCallback } from "react";
import { Trash2, ExternalLink } from "lucide-react";
import type { Application, PipelineStatus } from "@/types";

const COLUMNS: { key: PipelineStatus; label: string; color: string; badgeClass: string }[] = [
  { key: "por_aplicar",  label: "Por aplicar", color: "#6B7280", badgeClass: "bg-gray-100 text-gray-600" },
  { key: "aplicado",     label: "Aplicado",    color: "#3B82F6", badgeClass: "bg-blue-100 text-blue-600" },
  { key: "en_proceso",   label: "En proceso",  color: "#8B5CF6", badgeClass: "bg-purple-100 text-purple-600" },
  { key: "entrevista",   label: "Entrevista",  color: "#F59E0B", badgeClass: "bg-amber-100 text-amber-600" },
  { key: "oferta",       label: "Oferta",      color: "#10B981", badgeClass: "bg-green-100 text-green-600" },
  { key: "rechazado",    label: "Rechazado",   color: "#EF4444", badgeClass: "bg-red-100 text-red-600" },
];

const AVATAR_COLORS = [
  "bg-yellow-400", "bg-emerald-400", "bg-orange-400", "bg-blue-400",
  "bg-pink-400", "bg-purple-400", "bg-red-400", "bg-teal-400",
];
function avatarColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

function timeLabel(app: Application): string {
  const base = app.appliedAt ?? app.createdAt;
  const diff = Date.now() - new Date(base).getTime();
  const days = Math.floor(diff / 86400000);
  const prefix = app.status === "aplicado" ? "Aplicada" : "Guardada";
  if (days === 0) return `${prefix} hoy`;
  if (days === 1) return `${prefix} hace 1 día`;
  return `${prefix} hace ${days} días`;
}

export default function AplicacionesPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/applications");
    setApps(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function moveStatus(id: string, status: PipelineStatus) {
    setApps((prev) => prev.map((a) => a.id === id ? { ...a, status } : a));
    await fetch(`/api/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }

  async function deleteApp(id: string) {
    setApps((prev) => prev.filter((a) => a.id !== id));
    await fetch(`/api/applications/${id}`, { method: "DELETE" });
  }

  const byStatus = (status: PipelineStatus) => apps.filter((a) => a.status === status);

  function onDragStart(e: React.DragEvent, id: string) {
    e.dataTransfer.setData("appId", id);
    setDragging(id);
  }

  function onDrop(e: React.DragEvent, status: PipelineStatus) {
    const id = e.dataTransfer.getData("appId");
    if (id) moveStatus(id, status);
    setDragging(null);
  }

  if (loading) {
    return (
      <div className="p-6 h-full flex items-center justify-center text-sm text-gray-400">
        Cargando aplicaciones...
      </div>
    );
  }

  return (
    <div className="p-6 overflow-auto h-full">
      <h1 className="text-2xl font-bold text-gray-900">Mis aplicaciones</h1>
      <p className="text-sm text-gray-500 mt-1">
        {apps.length > 0
          ? `${apps.length} vacante${apps.length !== 1 ? "s" : ""} en tu pipeline`
          : "Guarda vacantes desde el dashboard para verlas aquí"}
      </p>

      <div className="flex gap-4 mt-6 overflow-x-auto pb-4 min-h-[60vh]">
        {COLUMNS.map(({ key, label, color, badgeClass }) => {
          const cards = byStatus(key);
          return (
            <div
              key={key}
              className="flex-shrink-0 w-[220px]"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => onDrop(e, key)}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                <span className="text-sm font-semibold text-gray-900">{label}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ml-auto ${badgeClass}`}>
                  {cards.length}
                </span>
              </div>

              <div className="flex flex-col gap-2 min-h-[80px]">
                {cards.map((app) => {
                  const initials = app.job.company.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
                  return (
                    <div
                      key={app.id}
                      draggable
                      onDragStart={(e) => onDragStart(e, app.id)}
                      onDragEnd={() => setDragging(null)}
                      className={`bg-white border border-gray-200 rounded-xl p-3 cursor-grab active:cursor-grabbing hover:border-gray-300 transition-all group ${
                        dragging === app.id ? "opacity-50 scale-95" : ""
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${avatarColor(app.job.company)}`}>
                          <span className="text-white text-xs font-bold">{initials}</span>
                        </div>
                        <p className="text-sm font-medium text-gray-900 truncate flex-1">{app.job.title}</p>
                      </div>

                      <p className="text-xs text-gray-500">{app.job.company}</p>
                      <p className="text-xs text-gray-400 mt-1">{timeLabel(app)}</p>

                      {/* Actions */}
                      <div className="flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <select
                          value={app.status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => moveStatus(app.id, e.target.value as PipelineStatus)}
                          className="flex-1 text-xs border border-gray-200 rounded-lg px-1.5 py-1 bg-white text-gray-600 focus:outline-none focus:ring-1 focus:ring-indigo-300"
                        >
                          {COLUMNS.map((c) => (
                            <option key={c.key} value={c.key}>{c.label}</option>
                          ))}
                        </select>
                        <a
                          href={app.job.portalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Abrir vacante"
                          className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"
                        >
                          <ExternalLink size={13} />
                        </a>
                        <button
                          onClick={() => deleteApp(app.id)}
                          title="Eliminar del pipeline"
                          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {cards.length === 0 && (
                  <div className="border-2 border-dashed border-gray-100 rounded-xl p-4 text-center">
                    <p className="text-xs text-gray-300">Arrastra aquí</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
