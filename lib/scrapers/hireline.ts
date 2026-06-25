import axios from "axios";
import * as cheerio from "cheerio";
import type { ScrapedJob } from "@/types";

const TECH_KEYWORDS = [
  "React", "Vue", "Angular", "Next.js", "Nuxt", "TypeScript", "JavaScript",
  "Node.js", "GraphQL", "AWS", "Tailwind", "CSS", "HTML", "Redux", "Webpack",
  "Cypress", "Playwright", "Selenium", "Jest", "QA", "Automation", "Testing",
  "Python", "Java", "Docker", "CI/CD", "REST", "API", "Git",
];

function extractTechStack(text: string): string[] {
  return TECH_KEYWORDS.filter((tech) => new RegExp(`\\b${tech}\\b`, "i").test(text));
}

function parseModality(text: string): ScrapedJob["modality"] {
  const lower = text.toLowerCase();
  if (lower.includes("remoto") || lower.includes("remote") || lower.includes("home office")) return "remoto";
  if (lower.includes("híbrido") || lower.includes("hibrido") || lower.includes("hybrid")) return "hibrido";
  if (lower.includes("presencial") || lower.includes("on-site")) return "presencial";
  return "no_especificado";
}

export async function scrapeHireline(keywords: string[]): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = [];

  for (const keyword of keywords) {
    try {
      const url = `https://hireline.io/mx/empleos?q=${encodeURIComponent(keyword)}`;

      const { data } = await axios.get(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept-Language": "es-MX,es;q=0.9",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Referer": "https://hireline.io/",
        },
        timeout: 12000,
      });

      const $ = cheerio.load(data);

      // Hireline job listings
      $("[class*='job'], [class*='Job'], [class*='vacancy'], [class*='oferta'], article").each((_, el) => {
        const title = $(el).find("h2, h3, [class*='title'], [class*='Title'], [class*='position']").first().text().trim();
        const company = $(el).find("[class*='company'], [class*='Company'], [class*='employer']").first().text().trim();
        const location = $(el).find("[class*='location'], [class*='Location'], [class*='place']").first().text().trim();
        const snippet = $(el).find("p, [class*='description'], [class*='summary']").first().text().trim();

        const linkEl = $(el).find("a[href*='/empleo'], a[href*='/job'], a[href*='/vacante']").first()
          || $(el).find("a").first();
        const href = linkEl.attr("href");
        const portalUrl = href
          ? href.startsWith("http") ? href : `https://hireline.io${href}`
          : null;

        if (!title || !company || !portalUrl || portalUrl === "https://hireline.io") return;

        jobs.push({
          title,
          company,
          portal: "hireline",
          portalUrl,
          modality: parseModality(location + " " + snippet),
          location: location || "México",
          techStack: extractTechStack(`${title} ${snippet}`),
          publishedAt: new Date(),
          description: snippet,
        });
      });

      await new Promise((r) => setTimeout(r, 1500));
    } catch (err) {
      console.error(`Hireline scraper failed for keyword "${keyword}":`, err);
    }
  }

  return jobs;
}
