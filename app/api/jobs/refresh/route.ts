import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fetchAndSaveJobs } from "@/lib/adzuna";
import type { CVProfile } from "@/types";

const TOOL_SKILLS = new Set([
  "cypress", "selenium", "playwright", "jest", "junit", "testng", "appium",
  "jira", "postman", "docker", "kubernetes", "terraform", "jenkins",
  "figma", "git", "sql", "mongodb", "postgresql", "redis", "aws", "gcp", "azure",
]);

function buildKeywords(profile: CVProfile): string[] {
  const roles = (profile.roles ?? []).slice(0, 3);
  const skills = (profile.skills ?? []);
  const level = profile.level === "senior" ? "Senior"
    : profile.level === "mid" ? "Semi Senior"
    : profile.level === "junior" ? "Junior" : "";

  const kws = new Set<string>();
  for (const role of roles) {
    if (level) kws.add(`${role} ${level}`);
    kws.add(role);
  }
  const searchable = skills.filter((s) => !TOOL_SKILLS.has(s.toLowerCase())).slice(0, 2);
  for (const s of searchable) {
    if (level) kws.add(`${s} ${level}`);
  }
  const tools = skills.filter((s) => TOOL_SKILLS.has(s.toLowerCase())).slice(0, 2);
  if (roles[0]) {
    for (const t of tools) kws.add(`${t} ${roles[0]}`);
  }
  return [...kws].slice(0, 6);
}

export async function POST(req: NextRequest) {
  try {
    const { cvId } = await req.json().catch(() => ({}));

    let profile: CVProfile | undefined;
    let keywords: string[] | undefined;

    if (cvId) {
      const cv = await db.cVProfile.findUnique({ where: { id: cvId } });
      if (cv) {
        profile = cv as unknown as CVProfile;
        keywords = buildKeywords(profile);
      }
    }

    const result = await fetchAndSaveJobs(keywords ?? [], profile);
    return NextResponse.json({ ...result, keywords });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Refresh failed" }, { status: 500 });
  }
}
