import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

export interface CVProfile {
  id: string;
  userId: string;
  fileName: string;
  candidateName?: string | null;
  skills: string[];
  yearsOfExperience?: number | null;
  roles: string[];
  level?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  companyLogo?: string | null;
  portal: string;
  portalUrl: string;
  modality: string;
  location?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryCurrency: string;
  seniority?: string | null;
  description?: string | null;
  techStack: string[];
  publishedAt: Date;
  expiresAt?: Date | null;
  isActive: boolean;
  compatScore?: number;
}

export interface ScrapedJob {
  title: string;
  company: string;
  portal: string;
  portalUrl: string;
  modality: "remoto" | "hibrido" | "presencial" | "no_especificado";
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  techStack: string[];
  seniority?: string;
  publishedAt: Date;
  expiresAt?: Date;
  description?: string;
}

export interface CVAnalysis {
  name: string;
  skills: string[];
  yearsOfExperience: number;
  roles: string[];
  level: "junior" | "semi-senior" | "senior";
}

export type PipelineStatus =
  | "por_aplicar"
  | "aplicado"
  | "en_proceso"
  | "entrevista"
  | "oferta"
  | "rechazado";

export interface Application {
  id: string;
  userId: string;
  jobId: string;
  job: Job;
  status: PipelineStatus;
  appliedAt?: Date | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
