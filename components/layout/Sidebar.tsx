"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Briefcase,
  CheckCircle,
  BarChart2,
  Settings,
} from "lucide-react";
import { useCVStore } from "@/store/cvStore";

const skillColors: Record<string, string> = {
  React: "bg-blue-50 text-blue-700",
  TypeScript: "bg-blue-50 text-blue-700",
  "Next.js": "bg-purple-50 text-purple-700",
  Vue: "bg-green-50 text-green-700",
  "Node.js": "bg-green-50 text-green-700",
  Nuxt: "bg-green-50 text-green-700",
  Tailwind: "bg-cyan-50 text-cyan-700",
  GraphQL: "bg-pink-50 text-pink-700",
  AWS: "bg-amber-50 text-amber-700",
};

interface SidebarProps {
  onUploadCV?: () => void;
}

export function Sidebar({ onUploadCV }: SidebarProps) {
  const pathname = usePathname();
  const { activeCV, mode } = useCVStore();
  const [jobCount, setJobCount] = useState<number | null>(null);
  const [appCount, setAppCount] = useState<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (mode === "personalized" && activeCV) params.set("cvId", activeCV.id);
    fetch(`/api/stats/general?${params}`)
      .then((r) => r.json())
      .then((d) => setJobCount(d.totalActiveJobs));
  }, [mode, activeCV]);

  useEffect(() => {
    fetch("/api/applications")
      .then((r) => r.json())
      .then((list: unknown[]) => setAppCount(list.length));
  }, []);

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/vacantes", label: "Vacantes", icon: Briefcase, badge: jobCount !== null ? jobCount.toString() : "…", badgeClass: "bg-gray-100 text-gray-600" },
    { href: "/aplicaciones", label: "Aplicaciones", icon: CheckCircle, badge: appCount !== null && appCount > 0 ? appCount.toString() : undefined, badgeClass: "bg-blue-100 text-blue-600" },
    { href: "/salarios", label: "Salarios", icon: BarChart2 },
    { href: "/configuracion", label: "Configuración", icon: Settings },
  ];

  return (
    <aside className="w-[200px] h-screen bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-gray-100">
        <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <span className="text-white text-[10px] font-bold">&lt;/&gt;</span>
        </div>
        <span className="text-gray-900 text-sm leading-tight">
          <span className="font-semibold">Front-end </span>
          <span className="font-bold">Jobs MX</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="mt-4 flex flex-col gap-0.5 px-2">
        {navItems.map(({ href, label, icon: Icon, badge, badgeClass }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-indigo-50 text-indigo-600 font-medium"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Icon size={16} />
              <span className="flex-1">{label}</span>
              {badge && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${badgeClass}`}>
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="mt-auto pb-4 px-2">
        {mode === "personalized" && activeCV ? (
          <>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider px-3 mb-2">
              Mis Skills (CV)
            </p>
            <div className="flex flex-wrap gap-1 px-3 mb-3">
              {activeCV.skills.slice(0, 7).map((skill) => (
                <span
                  key={skill}
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    skillColors[skill] ?? "bg-gray-100 text-gray-600"
                  }`}
                >
                  {skill}
                </span>
              ))}
            </div>
            <div className="px-3">
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500">Perfil completado</span>
                <span className="text-xs font-bold text-indigo-600">85%</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full mt-1">
                <div className="h-1.5 bg-indigo-500 rounded-full w-[85%]" />
              </div>
            </div>
          </>
        ) : (
          <button
            onClick={onUploadCV}
            className="w-full bg-indigo-50 border border-indigo-200 text-indigo-600 rounded-lg px-3 py-2 text-xs font-medium text-center hover:bg-indigo-100 transition-colors mx-1"
          >
            Sube tu CV
          </button>
        )}
      </div>
    </aside>
  );
}
