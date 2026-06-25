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
  if (lower.includes("remoto") || lower.includes("home office")) return "remoto";
  if (lower.includes("híbrido") || lower.includes("hibrido")) return "hibrido";
  if (lower.includes("presencial")) return "presencial";
  return "no_especificado";
}

export async function scrapeBumeran(keywords: string[]): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = [];

  for (const keyword of keywords) {
    try {
      const slug = keyword.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
      const url = `https://www.bumeran.com.mx/empleos-busqueda-${slug}.html`;

      const { data } = await axios.get(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept-Language": "es-MX,es;q=0.9",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Referer": "https://www.bumeran.com.mx/",
        },
        timeout: 12000,
      });

      const $ = cheerio.load(data);

      // Bumeran job cards
      $("[class*='JobCard'], [class*='job-card'], article[class*='aviso']").each((_, el) => {
        const title = $(el).find("h2, h3, [class*='title'], [class*='Title']").first().text().trim();
        const company = $(el).find("[class*='company'], [class*='Company'], [class*='empresa']").first().text().trim();
        const location = $(el).find("[class*='location'], [class*='Location'], [class*='lugar']").first().text().trim();
        const snippet = $(el).find("p, [class*='description'], [class*='descripcion']").first().text().trim();

        const linkEl = $(el).find("a").first();
        const href = linkEl.attr("href");
        const portalUrl = href
          ? href.startsWith("http") ? href : `https://www.bumeran.com.mx${href}`
          : null;

        if (!title || !company || !portalUrl) return;

        jobs.push({
          title,
          company,
          portal: "bumeran",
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
      console.error(`Bumeran scraper failed for keyword "${keyword}":`, err);
    }
  }

  return jobs;
}
