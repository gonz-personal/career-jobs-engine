import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { calculateCompatScore } from "@/lib/compatibility";
import type { Job, CVProfile } from "@/types";

const MIN_COMPAT_SCORE = 20; // Mínimo para mostrar en modo personalizado

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const portal = searchParams.get("portal");
  const modality = searchParams.get("modality");
  const cvId = searchParams.get("cvId");
  const sortBy = searchParams.get("sortBy") ?? "publishedAt";
  const limit = parseInt(searchParams.get("limit") ?? "20");

  const where = {
    isActive: true,
    ...(portal ? { portal } : {}),
    ...(modality ? { modality } : {}),
  };

  let activeCV: CVProfile | null = null;
  if (cvId) {
    const cv = await db.cVProfile.findUnique({ where: { id: cvId } });
    if (cv) activeCV = cv as unknown as CVProfile;
  }

  if (activeCV) {
    // Fetch todos los jobs sin limit para poder filtrar por compatibilidad real
    const allJobs = await db.job.findMany({ where, orderBy: { publishedAt: "desc" } });

    const scored = allJobs
      .map((job) => {
        const j = job as unknown as Job;
        return { ...j, compatScore: calculateCompatScore(j, activeCV!) };
      })
      .filter((j) => j.compatScore >= MIN_COMPAT_SCORE) // Solo jobs relevantes al CV
      .sort((a, b) => (b.compatScore ?? 0) - (a.compatScore ?? 0))
      .slice(0, limit);

    return NextResponse.json(scored);
  }

  // Modo general — sin CV activo: solo jobs de portales reales (no IA)
  const jobs = await db.job.findMany({
    where: { ...where, portal: { not: "ia" } },
    orderBy: { publishedAt: "desc" },
    take: limit,
  });

  return NextResponse.json(jobs.map((j) => j as unknown as Job));
}
