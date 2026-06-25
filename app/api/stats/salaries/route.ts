import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const cvId = req.nextUrl.searchParams.get("cvId");

  let skillsFilter: string[] | undefined;
  if (cvId) {
    const cv = await db.cVProfile.findUnique({ where: { id: cvId }, select: { skills: true } });
    if (cv?.skills?.length) skillsFilter = cv.skills;
  }

  const jobWhere = {
    isActive: true,
    salaryMin: { not: null },
    ...(skillsFilter ? { techStack: { hasSome: skillsFilter } } : {}),
  };

  const jobs = await db.job.findMany({
    where: jobWhere,
    select: { title: true, salaryMin: true, salaryMax: true, modality: true, location: true, seniority: true },
  });

  if (!jobs.length) {
    return NextResponse.json({ noData: true });
  }

  const avg = (arr: number[]) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
  const midSalary = (j: { salaryMin: number | null; salaryMax: number | null }) =>
    ((j.salaryMin ?? 0) + (j.salaryMax ?? j.salaryMin ?? 0)) / 2;

  // Overall
  const allMids = jobs.map(midSalary);
  const avgSalary = avg(allMids);
  const minSalary = Math.min(...jobs.map((j) => j.salaryMin ?? 0));
  const maxSalary = Math.max(...jobs.map((j) => j.salaryMax ?? j.salaryMin ?? 0));

  // By modality
  const byModality = ["remoto", "hibrido", "presencial"].map((mod) => {
    const subset = jobs.filter((j) => j.modality === mod);
    return { modality: mod, count: subset.length, avg: avg(subset.map(midSalary)) };
  }).filter((m) => m.count > 0);

  // Top salary roles (group by normalized title)
  const roleMap: Record<string, number[]> = {};
  jobs.forEach((j) => {
    const key = j.title.replace(/\b(senior|sr\.?|jr\.?|junior|lead)\b/gi, "").trim().slice(0, 30);
    if (!roleMap[key]) roleMap[key] = [];
    roleMap[key].push(midSalary(j));
  });
  const byRole = Object.entries(roleMap)
    .map(([name, vals]) => ({ name, avg: avg(vals), count: vals.length }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 5);

  return NextResponse.json({ avgSalary, minSalary, maxSalary, byModality, byRole, total: jobs.length });
}
