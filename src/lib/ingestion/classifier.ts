import type { EventCategory, EventMode } from "@/generated/prisma/enums"

export interface ClassificationResult {
  isAiRelated: boolean
  confidence: number
  category: EventCategory
  mode: EventMode
  topics: string[]
  needsReview: boolean
}

const AI_KEYWORDS: Record<string, number> = {
  "artificial intelligence": 1,
  "machine learning": 1,
  "deep learning": 1,
  "generative ai": 1,
  genai: 1,
  llm: 1,
  "large language model": 1,
  chatgpt: 0.8,
  "ai agent": 0.9,
  "prompt engineering": 0.9,
  "neural network": 0.9,
  nlp: 0.8,
  "computer vision": 0.8,
  "data science": 0.5,
  mlops: 0.8,
  "ai/ml": 1,
  "ai ": 0.4,
  " ml ": 0.4,
  rag: 0.4,
  pytorch: 0.6,
  tensorflow: 0.6,
  langchain: 0.9,
  "vector database": 0.7,
  huggingface: 0.8,
  "hugging face": 0.8,
}

const CATEGORY_KEYWORDS: { category: EventCategory; keywords: string[] }[] = [
  { category: "hackathon", keywords: ["hackathon", "hack day", "hacknight"] },
  { category: "workshop", keywords: ["workshop", "hands-on", "bootcamp"] },
  { category: "conference", keywords: ["conference", "summit", "expo"] },
  { category: "webinar", keywords: ["webinar", "online session"] },
  { category: "seminar", keywords: ["seminar", "lecture", "talk series"] },
  { category: "college_fest", keywords: ["fest", "techfest", "college fest"] },
  { category: "academic_conference", keywords: ["academic conference", "symposium", "ieee"] },
  { category: "networking", keywords: ["networking", "mixer", "social"] },
]

const ONLINE_KEYWORDS = ["online", "virtual", "zoom", "google meet", "webinar", "livestream"]
const HYBRID_KEYWORDS = ["hybrid"]

const CONFIDENCE_REVIEW_THRESHOLD = 0.4

function scoreText(text: string): { score: number; matched: string[] } {
  let score = 0
  const matched: string[] = []

  for (const [keyword, weight] of Object.entries(AI_KEYWORDS)) {
    if (text.includes(keyword)) {
      score += weight
      matched.push(keyword.trim())
    }
  }

  return { score, matched }
}

function guessCategory(text: string): EventCategory {
  for (const entry of CATEGORY_KEYWORDS) {
    if (entry.keywords.some((keyword) => text.includes(keyword))) {
      return entry.category
    }
  }

  return "meetup"
}

function guessMode(text: string): EventMode {
  const isOnline = ONLINE_KEYWORDS.some((keyword) => text.includes(keyword))
  const isHybrid = HYBRID_KEYWORDS.some((keyword) => text.includes(keyword))

  if (isHybrid) {
    return "hybrid"
  }

  return isOnline ? "online" : "in_person"
}

export function classifyEvent(title: string, description: string | null | undefined): ClassificationResult {
  const text = `${title} ${description ?? ""}`.toLowerCase()
  const { score, matched } = scoreText(text)

  const confidence = Math.min(1, score)
  const isAiRelated = confidence > 0

  return {
    isAiRelated,
    confidence,
    category: guessCategory(text),
    mode: guessMode(text),
    topics: Array.from(new Set(matched)),
    needsReview: confidence < CONFIDENCE_REVIEW_THRESHOLD,
  }
}
