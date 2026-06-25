import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { parseCV } from "@/lib/cv/parser";
import { analyzeCV } from "@/lib/cv/analyzer";
import { fetchAndSaveJobs } from "@/lib/adzuna";

const DEV_USER_ID = "dev-user-001";

async function getOrCreateDevUser() {
  return db.user.upsert({
    where: { email: "dev@localhost" },
    create: { id: DEV_USER_ID, email: "dev@localhost", name: "Dev User" },
    update: {},
  });
}

// Skills que son herramientas/frameworks específicos — no tienen sentido como "X Developer"
const TOOL_SKILLS = new Set([
  "cypress", "selenium", "playwright", "jest", "junit", "testng", "appium",
  "jira", "postman", "soapui", "gatling", "k6", "locust",
  "docker", "kubernetes", "terraform", "ansible", "jenkins", "github actions",
  "figma", "sketch", "zeplin", "photoshop", "illustrator",
  "git", "sql", "mongodb", "postgresql", "redis",
  "aws", "gcp", "azure",
]);

/** Build realistic job search keywords from CV analysis */
function buildKeywords(analysis: { skills: string[]; roles: string[]; level: string }): string[] {
  const roles = (analysis.roles ?? []).slice(0, 3);
  const skills = (analysis.skills ?? []);
  const level = analysis.level === "senior" ? "Senior"
    : analysis.level === "mid" ? "Semi Senior"
    : analysis.level === "junior" ? "Junior" : "";

  const keywords = new Set<string>();

  // 1. Roles con nivel (más específicos, mejor para búsqueda)
  for (const role of roles) {
    if (level) keywords.add(`${role} ${level}`);
    keywords.add(role);
  }

  // 2. Skills que SÍ funcionan como término de búsqueda (lenguajes/frameworks, no herramientas)
  const searchableSkills = skills.filter((s) => !TOOL_SKILLS.has(s.toLowerCase())).slice(0, 3);
  for (const skill of searchableSkills) {
    if (level) keywords.add(`${skill} ${level}`);
  }

  // 3. Combinar herramientas clave con el primer rol (ej: "Selenium QA Engineer")
  const toolSkills = skills.filter((s) => TOOL_SKILLS.has(s.toLowerCase())).slice(0, 2);
  const baseRole = roles[0] ?? "";
  for (const tool of toolSkills) {
    if (baseRole) keywords.add(`${tool} ${baseRole}`);
  }

  return [...keywords].slice(0, 6);
}

export async function POST(req: NextRequest) {
  try {
    const user = await getOrCreateDevUser();
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "File too large" }, { status: 400 });

    const userCVs = await db.cVProfile.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
    });

    if (userCVs.length >= 3) {
      await db.cVProfile.delete({ where: { id: userCVs[0].id } });
    }

    const text = await parseCV(file);
    const analysis = await analyzeCV(text);

    const cv = await db.cVProfile.create({
      data: {
        userId: user.id,
        fileName: file.name,
        candidateName: analysis.name,
        skills: analysis.skills,
        yearsOfExperience: analysis.yearsOfExperience,
        roles: analysis.roles,
        level: analysis.level,
        rawText: text,
        isActive: false,
      },
    });

    // Buscar vacantes en background — scrapers + IA si los scrapers no encuentran suficiente
    const keywords = buildKeywords(analysis);
    fetchAndSaveJobs(keywords, cv as unknown as import("@/types").CVProfile).catch((err) =>
      console.error("Background job search failed:", err)
    );

    return NextResponse.json({ ...cv, scrapeKeywords: keywords });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
