"use client";

import { useEffect, useState } from "react";
import { ChevronRight, Bookmark, BookmarkCheck } from "lucide-react";
import { useCVStore } from "@/store/cvStore";
import type { Job } from "@/types";

const PORTAL_COLORS: Record<string, string> = {
  linkedin: "bg-blue-50 text-blue-700",
  adzuna: "bg-emerald-50 text-emerald-700",
  occ: "bg-orange-50 text-orange-700",
  indeed: "bg-indigo-50 text-indigo-800",
  hireline: "bg-purple-50 text-purple-700",
  computrabajo: "bg-green-50 text-green-700",
  bumeran: "bg-cyan-50 text-cyan-700",
  ia: "bg-violet-50 text-violet-700",
};

const PORTAL_LABEL: Record<string, string> = {
  ia: "✦ IA",
};

const MODALITY_COLORS: Record<string, string> = {
  remoto: "bg-green-50 text-green-700",
  hibrido: "bg-amber-50 text-amber-700",
  presencial: "bg-gray-100 text-gray-600",
};

const TECH_COLORS: Record<string, string> = {
  react: "text-blue-600",
  typescript: "text-blue-500",
  "next.js": "text-gray-700",
  vue: "text-green-600",
  "node.js": "text-green-700",
  graphql: "text-pink-600",
  aws: "text-amber-600",
  tailwind: "text-cyan-600",
  tailwindcss: "text-cyan-600",
  nuxt: "text-green-600",
};

const AVATAR_COLORS = [
  "bg-yellow-400", "bg-emerald-400", "bg-orange-400", "bg-blue-400",
  "bg-pink-400", "bg-purple-400", "bg-red-400", "bg-teal-400",
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getCompatColor(score: number) {
  if (score >= 80) return "#10B981";
  if (score >= 60) return "#F59E0B";
  return "#EF4444";
}

function ScoreRing({ score }: { score: number }) {
  const [animated, setAnimated] = useState(false);
  const circumference = 2 * Math.PI * 18;
  const offset = animated ? circumference - (score / 100) * circumference : circumference;
  const color = getCompatColor(score);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <svg width="44" height="44" viewBox="0 0 44 44" className="flex-shrink-0">
      <circle cx="22" cy="22" r="18" fill="none" stroke="#E5E7EB" strokeWidth="3" />
      <circle
        cx="22" cy="22" r="18" fill="none"
        stroke={color} strokeWidth="3" strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 22 22)"
        style={{ transition: "stroke-dashoffset 800ms ease-out" }}
      />
      <text x="22" y="26" textAnchor="middle" fontSize="10" fontWeight="bold" fill={color}>
        {score}%
      </text>
    </svg>
  );
}

interface JobCardProps {
  job: Job;
  savedApplicationId?: string;
}

export function JobCard({ job, savedApplicationId }: JobCardProps) {
  const { mode } = useCVStore();
  const initials = job.company.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const avatarColor = getAvatarColor(job.company);
  const [appId, setAppId] = useState<string | null>(savedApplicationId ?? null);
  const [saving, setSaving] = useState(false);

  const timeAgo = () => {
    const diff = Date.now() - new Date(job.publishedAt).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "hoy";
    if (days === 1) return "hace 1 día";
    return `hace ${days} días`;
  };

  async function toggleSave(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (saving) return;
    setSaving(true);
    try {
      if (appId) {
        await fetch(`/api/applications/${appId}`, { method: "DELETE" });
        setAppId(null);
      } else {
        const res = await fetch("/api/applications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobId: job.id, status: "por_aplicar" }),
        });
        const data = await res.json();
        setAppId(data.id);
      }
    } finally {
      setSaving(false);
    }
  }

  const isAI = job.portal === "ia";

  return (
    <div className={`flex items-center gap-4 py-3 px-4 border-b transition-colors duration-150 group ${
      isAI
        ? "border-violet-100 hover:bg-violet-50/40"
        : "border-gray-100 hover:bg-gray-50"
    }`}>
      {/* Clickable area → opens portal */}
      <a
        href={job.portalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-4 flex-1 min-w-0"
      >
        {/* Avatar */}
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isAI ? "bg-violet-100" : avatarColor}`}>
          {isAI
            ? <span className="text-violet-600 text-base">✦</span>
            : <span className="text-white text-sm font-bold">{initials}</span>
          }
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{job.title}</p>
          <p className="text-xs text-gray-500 mt-0.5">{job.company}</p>
          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
            {isAI ? (
              <span className="text-xs px-2 py-0.5 rounded-full bg-violet-50 text-violet-600 border border-violet-200">
                Sugerencia de búsqueda
              </span>
            ) : (
              <>
                <span className={`text-xs px-2 py-0.5 rounded-full ${PORTAL_COLORS[job.portal] ?? "bg-gray-100 text-gray-600"}`}>
                  {PORTAL_LABEL[job.portal] ?? job.portal}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${MODALITY_COLORS[job.modality] ?? "bg-gray-100 text-gray-600"}`}>
                  {job.modality}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Tech stack */}
        <div className="flex flex-col gap-0.5 items-start w-24">
          {job.techStack.slice(0, 3).map((tech) => (
            <span key={tech} className={`text-xs font-medium ${TECH_COLORS[tech.toLowerCase()] ?? "text-gray-600"}`}>
              {tech}
            </span>
          ))}
        </div>

        {/* Salary + date — sin salario para sugerencias IA */}
        <div className="text-right flex flex-col items-end flex-shrink-0">
          {!isAI && job.salaryMin ? (
            <p className="text-sm font-semibold text-gray-900">
              ${(job.salaryMin / 1000).toFixed(0)}k – ${((job.salaryMax ?? job.salaryMin) / 1000).toFixed(0)}k
            </p>
          ) : !isAI ? (
            <p className="text-sm text-gray-400">No especificado</p>
          ) : null}
          {isAI
            ? <p className="text-xs text-violet-400">Buscar en portal →</p>
            : <p className="text-xs text-gray-400 mt-0.5">{timeAgo()}</p>
          }
        </div>

        {/* Score ring o chevron */}
        {mode === "personalized" && job.compatScore !== undefined ? (
          <ScoreRing score={job.compatScore} />
        ) : (
          <ChevronRight size={16} className={isAI ? "text-violet-300" : "text-gray-300"} />
        )}
      </a>

      {/* Save button — outside the <a> */}
      <button
        onClick={toggleSave}
        disabled={saving}
        title={appId ? "Quitar de pipeline" : "Guardar en pipeline"}
        className={`flex-shrink-0 p-1.5 rounded-lg transition-colors opacity-0 group-hover:opacity-100 ${
          appId
            ? "text-indigo-600 bg-indigo-50 opacity-100"
            : "text-gray-400 hover:text-indigo-600 hover:bg-indigo-50"
        }`}
      >
        {appId ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
      </button>
    </div>
  );
}
