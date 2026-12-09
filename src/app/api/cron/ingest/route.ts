import { NextResponse } from "next/server"
import { runIngestion } from "@/lib/ingestion/run"

export async function GET(request: Request): Promise<Response> {
  const authHeader = request.headers.get("authorization")
  const cronSecret = process.env.CRON_SECRET

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const summaries = await runIngestion()
  return NextResponse.json({ summaries })
}
