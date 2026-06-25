import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const DEV_USER_ID = "dev-user-001";

export async function GET() {
  const applications = await db.application.findMany({
    where: { userId: DEV_USER_ID },
    include: { job: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(applications);
}

export async function POST(req: NextRequest) {
  const { jobId, status = "por_aplicar" } = await req.json();
  if (!jobId) return NextResponse.json({ error: "jobId required" }, { status: 400 });

  const existing = await db.application.findFirst({
    where: { userId: DEV_USER_ID, jobId },
  });
  if (existing) return NextResponse.json(existing);

  const application = await db.application.create({
    data: {
      userId: DEV_USER_ID,
      jobId,
      status,
      appliedAt: status === "aplicado" ? new Date() : null,
    },
    include: { job: true },
  });
  return NextResponse.json(application, { status: 201 });
}
