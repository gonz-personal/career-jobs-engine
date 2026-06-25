import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const portalSearchUrl = (portal: string, query: string) => {
  const q = encodeURIComponent(query);
  switch (portal) {
    case "linkedin":    return `https://www.linkedin.com/jobs/search/?keywords=${q}&location=M%C3%A9xico`;
    case "indeed":      return `https://mx.indeed.com/jobs?q=${q}&l=M%C3%A9xico`;
    case "occ":         return `https://www.occ.com.mx/empleos/de-${q.replace(/%20/g, "-")}/en-mexico/`;
    case "hireline":    return `https://hireline.io/mx/empleos?q=${q}`;
    case "computrabajo":return `https://www.computrabajo.com.mx/empleos-de-${q.replace(/%20/g, "-")}`;
    case "bumeran":     return `https://www.bumeran.com.mx/empleos-busqueda-${q.replace(/%20/g, "-")}.html`;
    default:            return `https://www.linkedin.com/jobs/search/?keywords=${q}`;
  }
};

async function main() {
  // No insertamos jobs hardcodeados — los jobs reales vienen del scraper al subir un CV.
  // Solo limpiamos alertas anteriores.
  await prisma.job.deleteMany();

  await prisma.alert.deleteMany();
  await prisma.alert.createMany({
    data: [
      { type: "new_job", message: "3 vacantes con +90% de compatibilidad", isRead: false },
      { type: "expiring", message: "Vacante en Clip expira en 2 días", isRead: false },
      { type: "trend", message: "Next.js es la skill #1 más demandada", isRead: true },
    ],
  });

  console.log("✅ Seed completado: 10 vacantes + 3 alertas");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
