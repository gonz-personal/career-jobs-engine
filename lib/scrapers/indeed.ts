import axios from "axios";
import * as cheerio from "cheerio";
import type { ScrapedJob } from "@/types";

const TECH_KEYWORDS = [
  "React", "Vue", "Angular", "Next.js", "Nuxt", "TypeScript", "JavaScript",
  "Node.js", "GraphQL", "AWS", "Tailwind", "CSS", "HTML", "Redux", "Webpack",
  "Cypress", "Playwright", "Selenium", "Jest", "Testing", "QA", "Automation",
  "Python", "Java", "Docker", "CI/CD", "REST", "API",
];

function extractTechStack(text: string): string[] {
  return TECH_KEYWORDS.filter((tech) =>
    new RegExp(`\\b${tech}\\b`, "i").test(text)
  );
}

function parseModality(text: string): ScrapedJob["modality"] {
  const lower = text.toLowerCase();
  if (lower.includes("remoto") || lower.includes("remote")) return "remoto";
  if (lower.includes("híbrido") || lower.includes("hibrido") || lower.includes("hybrid")) return "hibrido";
  if (lower.includes("presencial") || lower.includes("on-site")) return "presencial";
  return "no_especificado";
}

export async function scrapeIndeed(keywords: string[]): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = [];

  for (const keyword of keywords) {
    try {
      const url = `https://mx.indeed.com/jobs?q=${encodeURIComponent(keyword)}&l=M%C3%A9xico&fromage=14&limit=10`;

      const { data } = await axios.get(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept-Language": "es-MX,es;q=0.9",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
        timeout: 12000,
      });

      const $ = cheerio.load(data);

      $(".job_seen_beacon, .resultContent").each((_, el) => {
        const title = $(el).find("[data-testid='jobTitle'], .jobTitle").text().trim();
        const company = $(el).find("[data-testid='company-name'], .companyName").text().trim();
        const location = $(el).find("[data-testid='text-location'], .companyLocation").text().trim();
        const snippet = $(el).find(".job-snippet, [data-testid='job-snippet']").text().trim();

        // Extract actual job key for detail page URL
        const linkEl = $(el).find("a[data-jk], .jcs-JobTitle");
        const jobKey =
          linkEl.attr("data-jk") ??
          $(el).find("[id^='job_']").attr("id")?.replace("job_", "") ??
          linkEl.closest("[id^='job_']").attr("id")?.replace("job_", "");

        const portalUrl = jobKey
          ? `https://mx.indeed.com/viewjob?jk=${jobKey}`
          : null;

        // Skip jobs without a real detail URL
        if (!title || !company || !portalUrl) return;

        jobs.push({
          title,
          company,
          portal: "indeed",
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
      console.error(`Indeed scraper failed for keyword "${keyword}":`, err);
    }
  }

  return jobs;
}
