import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const DEV_USER_ID = "dev-user-001";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { status, notes } = await req.json();

  const application = await db.application.updateMany({
    where: { id, userId: DEV_USER_ID },
    data: {
      ...(status && { status }),
      ...(status === "aplicado" ? { appliedAt: new Date() } : {}),
      ...(notes !== undefined && { notes }),
    },
  });
  return NextResponse.json(application);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.application.deleteMany({ where: { id, userId: DEV_USER_ID } });
  return NextResponse.json({ ok: true });
}
