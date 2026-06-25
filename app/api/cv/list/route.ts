import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const DEV_USER_ID = "dev-user-001";

export async function GET() {
  const cvs = await db.cVProfile.findMany({
    where: { userId: DEV_USER_ID },
    orderBy: { createdAt: "desc" },
    take: 3,
  });
  return NextResponse.json(cvs);
}
