import { NextResponse } from "next/server"
import { runIngestion } from "@/lib/ingestion/run"

export async function GET(request: Request): Promise<Response> {
  const authHeader = request.headers.get("authorization")

  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const summaries = await runIngestion()
  return NextResponse.json({ summaries })
}
