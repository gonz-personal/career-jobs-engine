import type { Job, CVProfile } from "@/types";

export function calculateCompatScore(job: Job, profile: CVProfile): number {
  const jobSkills = job.techStack.map((s) => s.toLowerCase());
  const mySkills = (profile.skills ?? []).map((s) => s.toLowerCase());
  const jobText = `${job.title} ${job.description ?? ""}`.toLowerCase();

  // Qué porcentaje de los skills del job tiene el candidato
  const jobToCV =
    jobSkills.length > 0
      ? jobSkills.filter((s) => mySkills.includes(s)).length / jobSkills.length
      : 0;

  // Qué porcentaje de los skills del CV aplican al job
  const cvToJob =
    mySkills.length > 0
      ? mySkills.filter((s) => jobSkills.includes(s)).length / mySkills.length
      : 0;

  // También contar skills del CV que aparecen en título/descripción del job
  const textMatches = mySkills.filter((s) => s.length > 2 && jobText.includes(s)).length;
  const textBonus = Math.min(textMatches * 4, 16);

  const skillScore = (jobToCV * 0.7 + cvToJob * 0.3) * 60;
  const totalSkillPoints = skillScore + textBonus;

  // Sin ninguna coincidencia de skills → score muy bajo, no tiene sentido mostrar este job
  if (totalSkillPoints === 0) {
    return 0;
  }

  // Bonus de seniority y experiencia solo tienen peso si hay skill overlap
  const seniorityBonus = job.seniority === profile.level ? 15 : 5;
  const expBonus = (profile.yearsOfExperience ?? 0) >= 3 ? 10 : 4;

  return Math.min(99, Math.round(totalSkillPoints + seniorityBonus + expBonus));
}
