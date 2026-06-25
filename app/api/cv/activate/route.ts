import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const DEV_USER_ID = "dev-user-001";

export async function PATCH(req: NextRequest) {
  const { cvId } = await req.json();
  if (!cvId) return NextResponse.json({ error: "cvId required" }, { status: 400 });

  await db.cVProfile.updateMany({ where: { userId: DEV_USER_ID }, data: { isActive: false } });
  const cv = await db.cVProfile.update({ where: { id: cvId }, data: { isActive: true } });

  return NextResponse.json(cv);
}
