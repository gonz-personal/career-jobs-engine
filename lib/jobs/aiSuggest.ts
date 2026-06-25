import Anthropic from "@anthropic-ai/sdk";
import type { CVProfile, ScrapedJob } from "@/types";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface AIJob {
  title: string;
  company: string;
  modality: "remoto" | "hibrido" | "presencial";
  location: string;
  techStack: string[];
  seniority: string;
  description: string;
  searchUrl: string;
}

export async function generateJobSuggestions(profile: CVProfile): Promise<ScrapedJob[]> {
  const prompt = `Eres un experto en el mercado laboral tecnológico de México.

Basándote en este perfil de candidato, genera 12 vacantes REALISTAS que actualmente existen o existirían en México para este perfil. Usa empresas reales que operan en México (startups, corporativos, multinacionales con presencia en MX).

PERFIL DEL CANDIDATO:
- Nombre: ${profile.candidateName ?? "Candidato"}
- Roles: ${(profile.roles ?? []).join(", ")}
- Skills: ${(profile.skills ?? []).join(", ")}
- Años de experiencia: ${profile.yearsOfExperience ?? "?"}
- Nivel: ${profile.level ?? "senior"}

INSTRUCCIONES:
- Las vacantes DEBEN ser 100% relevantes al perfil (QA → vacantes de QA, Backend → Backend, etc.)
- Usa nombres de empresas reales conocidas en México o LATAM
- Mezcla modalidades: remoto, hibrido, presencial
- El campo "searchUrl" debe ser una URL de búsqueda en Indeed MX (https://mx.indeed.com/jobs?q=TITULO&l=México) o OCC (https://www.occ.com.mx/empleos/de-TITULO/) — NO uses LinkedIn (requiere login)
- Descripción breve (1-2 oraciones) de lo que haría el candidato en esa empresa
- NO incluyas salarios — son sugerencias de búsqueda, no ofertas concretas

Responde SOLO con un array JSON válido, sin markdown ni texto adicional:
[
  {
    "title": "string",
    "company": "string",
    "modality": "remoto" | "hibrido" | "presencial",
    "location": "string (ej: CDMX, MTY, Remoto México)",
    "techStack": ["skill1", "skill2"],
    "seniority": "junior" | "semi-senior" | "senior",
    "description": "string",
    "searchUrl": "string"
  }
]`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response");

  const raw = content.text
    .replace(/^```(?:json)?\n?/i, "")
    .replace(/\n?```$/i, "")
    .trim();

  const aiJobs: AIJob[] = JSON.parse(raw);

  return aiJobs.map((j): ScrapedJob => ({
    title: j.title,
    company: j.company,
    portal: "ia",
    portalUrl: j.searchUrl,
    modality: j.modality,
    location: j.location,
    techStack: j.techStack,
    seniority: j.seniority,
    publishedAt: new Date(),
    expiresAt: new Date(Date.now() + 14 * 86400000),
    description: j.description,
  }));
}
