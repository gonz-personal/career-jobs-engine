import { db } from "@/lib/db";
import type { CVProfile, ScrapedJob } from "@/types";

const APP_ID = process.env.ADZUNA_APP_ID!;
const APP_KEY = process.env.ADZUNA_APP_KEY!;
const BASE = "https://api.adzuna.com/v1/api/jobs/mx/search";

const TECH_KEYWORDS = [
  "react", "vue", "angular", "typescript", "javascript", "node", "next",
  "nuxt", "graphql", "docker", "aws", "python", "java", "kotlin", "swift",
  "flutter", "tailwind", "prisma", "postgresql", "mongodb", "cypress",
  "playwright", "selenium", "jest", "testing", "qa", "automation",
];

function extractTechStack(text: string): string[] {
  const lower = text.toLowerCase();
  return TECH_KEYWORDS.filter((t) => lower.includes(t)).map((t) =>
    t === "next" ? "Next.js" : t === "nuxt" ? "Nuxt" : t === "node" ? "Node.js" :
    t.charAt(0).toUpperCase() + t.slice(1)
  );
}

function parseModality(text: string): ScrapedJob["modality"] {
  const lower = text.toLowerCase();
  if (lower.includes("remot") || lower.includes("home office")) return "remoto";
  if (lower.includes("híbrido") || lower.includes("hybrid")) return "hibrido";
  if (lower.includes("presencial") || lower.includes("on-site") || lower.includes("onsite")) return "presencial";
  return "no_especificado";
}

async function fetchAdzuna(keyword: string, page = 1): Promise<ScrapedJob[]> {
  const params = new URLSearchParams({
    app_id: APP_ID,
    app_key: APP_KEY,
    results_per_page: "20",
    what: keyword,
    where: "Mexico",
  });

  const res = await fetch(`${BASE}/1?${params}`);
  if (!res.ok) throw new Error(`Adzuna ${res.status}`);
  const data = await res.json();

  return (data.results ?? []).map((r: Record<string, unknown>): ScrapedJob => {
    const description = String((r.description as string) ?? "");
    const title = String((r.title as string) ?? "");
    const location = (r.location as { display_name?: string })?.display_name ?? "México";
    const company = (r.company as { display_name?: string })?.display_name ?? "Empresa";

    return {
      title,
      company,
      portal: "adzuna",
      portalUrl: String(r.redirect_url ?? ""),
      modality: parseModality(description + " " + title + " " + location),
      location,
      salaryMin: r.salary_min ? Math.round(Number(r.salary_min)) : undefined,
      salaryMax: r.salary_max ? Math.round(Number(r.salary_max)) : undefined,
      techStack: extractTechStack(title + " " + description),
      seniority: /senior|sr\./i.test(title) ? "senior" : /junior|jr\./i.test(title) ? "junior" : "semi-senior",
      publishedAt: new Date(String(r.created ?? Date.now())),
      expiresAt: new Date(Date.now() + 30 * 86400000),
      description: description.slice(0, 500),
    };
  });
}

async function saveJobs(jobs: ScrapedJob[]): Promise<number> {
  let saved = 0;
  for (const job of jobs) {
    if (!job.portalUrl) continue;
    const existing = await db.job.findFirst({
      where: { title: job.title, company: job.company },
    });
    if (!existing) {
      await db.job.create({
        data: {
          title: job.title,
          company: job.company,
          portal: job.portal,
          portalUrl: job.portalUrl,
          modality: job.modality,
          location: job.location,
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          techStack: job.techStack,
          seniority: job.seniority ?? "senior",
          publishedAt: job.publishedAt,
          expiresAt: job.expiresAt,
          description: job.description,
          isActive: true,
        },
      });
      saved++;
    }
  }
  return saved;
}

const DEFAULT_KEYWORDS = [
  "Frontend Developer Senior",
  "React Developer Senior",
  "Backend Developer Senior",
  "Full Stack Developer Senior",
];

export async function fetchAndSaveJobs(
  keywords: string[],
  _profile?: CVProfile
): Promise<{ jobsFound: number; jobsNew: number; duration: number; byPortal: Record<string, number> }> {
  const start = Date.now();
  const kws = keywords.length > 0 ? keywords : DEFAULT_KEYWORDS;

  const results = await Promise.allSettled(
    kws.map((kw) => fetchAdzuna(kw))
  );

  const allJobs: ScrapedJob[] = [];
  for (const r of results) {
    if (r.status === "fulfilled") allJobs.push(...r.value);
    else console.error("[Adzuna]", r.reason);
  }

  // Dedup by title+company (Adzuna publishes same job with multiple IDs)
  const seen = new Set<string>();
  const unique = allJobs.filter((j) => {
    if (!j.portalUrl) return false;
    const key = `${j.title.toLowerCase().trim()}|${j.company.toLowerCase().trim()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const saved = await saveJobs(unique);

  return {
    jobsFound: allJobs.length,
    jobsNew: saved,
    duration: Date.now() - start,
    byPortal: { adzuna: saved },
  };
}
