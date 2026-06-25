import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const DEV_USER_ID = "dev-user-001";

export async function PATCH() {
  await db.cVProfile.updateMany({ where: { userId: DEV_USER_ID }, data: { isActive: false } });
  return NextResponse.json({ ok: true });
}
