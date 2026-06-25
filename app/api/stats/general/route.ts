import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const cvId = req.nextUrl.searchParams.get("cvId");

  // When a CV is active, filter stats to jobs whose techStack overlaps with the CV's skills
  let skillsFilter: string[] | undefined;
  if (cvId) {
    const cv = await db.cVProfile.findUnique({ where: { id: cvId }, select: { skills: true } });
    if (cv?.skills?.length) skillsFilter = cv.skills;
  }

  const jobWhere = {
    isActive: true,
    ...(skillsFilter
      ? { techStack: { hasSome: skillsFilter } }          // modo personalizado: incluye IA
      : { portal: { not: "ia" as const } }),              // modo general: solo portales reales
  };

  const [totalActiveJobs, jobsByPortal, topTechs] = await Promise.all([
    db.job.count({ where: jobWhere }),
    db.job.groupBy({ by: ["portal"], where: jobWhere, _count: true }),
    db.job.findMany({ where: jobWhere, select: { techStack: true } }),
  ]);

  const yesterday = new Date(Date.now() - 86400000);
  const newToday = await db.job.count({
    where: { ...jobWhere, publishedAt: { gte: yesterday } },
  });

  const salaryJobs = await db.job.findMany({
    where: { ...jobWhere, salaryMin: { not: null } },
    select: { salaryMin: true, salaryMax: true },
  });
  const avgSalary = salaryJobs.length
    ? Math.round(
        salaryJobs.reduce((acc, j) => acc + ((j.salaryMin ?? 0) + (j.salaryMax ?? j.salaryMin ?? 0)) / 2, 0) /
          salaryJobs.length
      )
    : 0;

  const techCount: Record<string, number> = {};
  topTechs.forEach((j) => j.techStack.forEach((t) => { techCount[t] = (techCount[t] ?? 0) + 1; }));
  const sortedTechs = Object.entries(techCount).sort((a, b) => b[1] - a[1]).slice(0, 8);

  return NextResponse.json({
    totalActiveJobs,
    newToday,
    avgSalary,
    activePortals: jobsByPortal.length,
    jobsByPortal: jobsByPortal.map((p) => ({ portal: p.portal, count: p._count })),
    topTechs: sortedTechs.map(([tech, count]) => ({ tech, count })),
  });
}
