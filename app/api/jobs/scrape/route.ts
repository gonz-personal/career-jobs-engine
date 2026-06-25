import { NextRequest, NextResponse } from "next/server";
import { runAllScrapers } from "@/lib/scrapers";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const keywords: string[] | undefined = Array.isArray(body.keywords) ? body.keywords : undefined;
    const result = await runAllScrapers(keywords);
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Scraping failed" }, { status: 500 });
  }
}
