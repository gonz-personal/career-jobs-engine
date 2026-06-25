import Anthropic from "@anthropic-ai/sdk";
import type { CVAnalysis } from "@/types";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function analyzeCV(text: string): Promise<CVAnalysis> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: `Eres un analizador de CVs para desarrolladores Front-end.
Extrae del siguiente CV:
1. Nombre completo del candidato
2. Skills técnicas (frameworks, lenguajes, herramientas)
3. Años de experiencia total
4. Roles que ha desempeñado
5. Nivel estimado: junior | semi-senior | senior

Responde SOLO en JSON con esta estructura exacta, sin texto adicional ni markdown:
{
  "name": string,
  "skills": string[],
  "yearsOfExperience": number,
  "roles": string[],
  "level": "junior" | "semi-senior" | "senior"
}`,
    messages: [{ role: "user", content: text }],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");

  // Strip markdown code fences if Claude wraps the JSON
  const raw = content.text.replace(/^```(?:json)?\n?/i, "").replace(/\n?```$/i, "").trim();
  return JSON.parse(raw) as CVAnalysis;
}
