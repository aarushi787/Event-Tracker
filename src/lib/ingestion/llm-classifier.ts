import { classifyEvent, type ClassificationResult } from "@/lib/ingestion/classifier"
import type { EventCategory, EventMode } from "@/generated/prisma/enums"

const CATEGORY_VALUES: EventCategory[] = [
  "meetup",
  "workshop",
  "conference",
  "webinar",
  "hackathon",
  "seminar",
  "college_fest",
  "academic_conference",
  "networking",
]
const MODE_VALUES: EventMode[] = ["in_person", "online", "hybrid"]

// Only worth an LLM call when the keyword pass is genuinely ambiguous: a
// clear hit or a clear miss doesn't need a second opinion.
const AMBIGUOUS_MIN = 0
const AMBIGUOUS_MAX = 0.6

interface LlmJudgment {
  isAiRelated: boolean
  confidence: number
  category: EventCategory
  mode: EventMode
  topics: string[]
}

function buildPrompt(title: string, description: string | null | undefined): string {
  return `You classify tech-community event listings for an "AI events in Pune" directory.

Event title: ${title}
Event description: ${(description ?? "").slice(0, 2000)}

Reply with ONLY a JSON object, no prose, matching exactly this shape:
{
  "isAiRelated": boolean,
  "confidence": number between 0 and 1,
  "category": one of ${JSON.stringify(CATEGORY_VALUES)},
  "mode": one of ${JSON.stringify(MODE_VALUES)},
  "topics": array of up to 5 short lowercase topic strings
}`
}

function parseJudgment(raw: string): LlmJudgment | null {
  const match = raw.match(/\{[\s\S]*\}/)
  if (!match) return null

  try {
    const parsed = JSON.parse(match[0]) as Partial<LlmJudgment>
    if (
      typeof parsed.isAiRelated !== "boolean" ||
      typeof parsed.confidence !== "number" ||
      !CATEGORY_VALUES.includes(parsed.category as EventCategory) ||
      !MODE_VALUES.includes(parsed.mode as EventMode)
    ) {
      return null
    }
    return {
      isAiRelated: parsed.isAiRelated,
      confidence: Math.max(0, Math.min(1, parsed.confidence)),
      category: parsed.category as EventCategory,
      mode: parsed.mode as EventMode,
      topics: Array.isArray(parsed.topics) ? parsed.topics.slice(0, 5).map(String) : [],
    }
  } catch {
    return null
  }
}

async function askOllama(prompt: string): Promise<string | null> {
  const url = process.env.OLLAMA_URL
  const model = process.env.OLLAMA_MODEL
  if (!url || !model) return null

  try {
    const response = await fetch(`${url.replace(/\/$/, "")}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, prompt, stream: false }),
      signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok) return null
    const data = (await response.json()) as { response?: string }
    return data.response ?? null
  } catch {
    return null
  }
}

async function askClaude(prompt: string): Promise<string | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return null

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-5-5",
        max_tokens: 300,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok) return null
    const data = (await response.json()) as { content?: { text?: string }[] }
    return data.content?.[0]?.text ?? null
  } catch {
    return null
  }
}

export async function classifyEventWithAi(
  title: string,
  description: string | null | undefined
): Promise<ClassificationResult> {
  const keywordResult = classifyEvent(title, description)

  const engine = process.env.CLASSIFIER
  if (engine !== "ollama" && engine !== "claude") {
    return keywordResult
  }

  if (keywordResult.confidence < AMBIGUOUS_MIN || keywordResult.confidence > AMBIGUOUS_MAX) {
    return keywordResult
  }

  const prompt = buildPrompt(title, description)
  const raw = engine === "ollama" ? await askOllama(prompt) : await askClaude(prompt)
  if (!raw) return keywordResult

  const judgment = parseJudgment(raw)
  if (!judgment) return keywordResult

  return {
    isAiRelated: judgment.isAiRelated,
    confidence: judgment.confidence,
    category: judgment.category,
    mode: judgment.mode,
    topics: judgment.topics.length > 0 ? judgment.topics : keywordResult.topics,
    needsReview: judgment.confidence < 0.4,
  }
}
