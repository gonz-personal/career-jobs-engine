import { db } from "@/lib/db";
import { scrapeIndeed } from "./indeed";
import { scrapeOCC } from "./occ";
import { scrapeComputrabajo } from "./computrabajo";
import { scrapeBumeran } from "./bumeran";
import { scrapeHireline } from "./hireline";
import { generateJobSuggestions } from "@/lib/jobs/aiSuggest";
import type { CVProfile, ScrapedJob } from "@/types";

const DEFAULT_KEYWORDS = [
  "Frontend Developer Senior",
  "React Developer Senior",
  "Next.js Developer",
  "TypeScript Developer Senior",
];

async function saveJobs(jobs: ScrapedJob[]): Promise<number> {
  let saved = 0;
  for (const job of jobs) {
    const existing = await db.job.findFirst({ where: { portalUrl: job.portalUrl } });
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
          publishedAt: job.publishedAt,
          expiresAt: job.expiresAt,
          description: job.description,
          seniority: job.seniority ?? "senior",
          isActive: true,
        },
      });
      saved++;
    }
  }
  return saved;
}

export async function runAllScrapers(
  keywords: string[] = DEFAULT_KEYWORDS,
  portals: string[] = ["indeed", "occ", "computrabajo", "bumeran", "hireline"],
  profile?: CVProfile
): Promise<{ jobsFound: number; jobsNew: number; duration: number; byPortal: Record<string, number> }> {
  const start = Date.now();

  const scraperMap: Record<string, (kws: string[]) => Promise<ScrapedJob[]>> = {
    indeed:       (kws) => scrapeIndeed(kws),
    occ:          (kws) => scrapeOCC(kws),
    computrabajo: (kws) => scrapeComputrabajo(kws),
    bumeran:      (kws) => scrapeBumeran(kws),
    hireline:     (kws) => scrapeHireline(kws),
  };

  const scraperResults = await Promise.all(
    portals
      .filter((p) => scraperMap[p])
      .map((p) =>
        scraperMap[p](keywords)
          .then((jobs) => ({ portal: p, jobs }))
          .catch((err) => {
            console.error(`Scraper ${p} failed:`, err);
            return { portal: p, jobs: [] as ScrapedJob[] };
          })
      )
  );

  const byPortal: Record<string, number> = {};
  let jobsNew = 0;

  for (const { portal, jobs } of scraperResults) {
    byPortal[portal] = 0;
    const saved = await saveJobs(jobs);
    byPortal[portal] = saved;
    jobsNew += saved;
  }

  const jobsFound = scraperResults.reduce((sum, r) => sum + r.jobs.length, 0);

  // Si los scrapers no encontraron suficiente, usar Claude para generar vacantes personalizadas
  if (profile && jobsNew < 5) {
    console.log(`Scrapers found ${jobsNew} jobs — using Claude AI to generate personalized suggestions`);
    try {
      const aiJobs = await generateJobSuggestions(profile);
      const aiSaved = await saveJobs(aiJobs);
      byPortal["ia"] = aiSaved;
      jobsNew += aiSaved;
      console.log(`Claude generated ${aiSaved} new job suggestions`);
    } catch (err) {
      console.error("AI job generation failed:", err);
    }
  }

  return { jobsFound: jobsFound + (byPortal["ia"] ?? 0), jobsNew, duration: Date.now() - start, byPortal };
}
