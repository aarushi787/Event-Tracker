import "dotenv/config"
import { PrismaClient } from "../src/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error("DATABASE_URL is not set")
}

// This seed data is fabricated demo content (fake speakers, placeholder
// images, invented venues) meant only for a local/dev database. `prisma
// migrate dev` runs this script automatically after every migration, and
// this project uses a single hosted DATABASE_URL for both local work and
// the deployed app, so an accidental run here would pollute real production
// data — as happened once already. Require an explicit opt-in before writing.
if (process.env.SEED_CONFIRM !== "yes-seed-fake-demo-data") {
  throw new Error(
    "Refusing to run prisma/seed.ts: this inserts fabricated demo events, not real data.\n" +
      "Set SEED_CONFIRM=yes-seed-fake-demo-data only when you intend to seed a local/dev database."
  )
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
})

interface SeedEvent {
  slug: string
  title: string
  description: string
  startAt: Date
  endAt: Date
  venueName: string
  address: string
  area: string
  lat: number
  lng: number
  mode: "in_person" | "online" | "hybrid"
  isFree: boolean
  priceText?: string
  organizer: string
  speakers: { name: string; title: string }[]
  category:
    | "meetup"
    | "conference"
    | "workshop"
    | "hackathon"
    | "seminar"
    | "webinar"
    | "academic_conference"
    | "college_fest"
    | "networking"
  topics: string[]
  imageUrl: string
  primaryUrl: string
  registrationDeadline?: Date
  almostFull?: boolean
  fingerprint: string
}

const seedEvents: SeedEvent[] = [
  {
    slug: "gdg-pune-genai-meetup-dec-2026",
    title: "GDG Pune: Building with Gemini & GenAI",
    description:
      "A hands-on evening with GDG Pune covering Gemini API fundamentals, RAG pipelines, and agentic workflows. Lightning talks from local builders plus networking over snacks.",
    startAt: new Date("2026-12-13T09:00:00Z"),
    endAt: new Date("2026-12-13T12:30:00Z"),
    venueName: "GreyOrange Office",
    address: "Marisoft IT Park, Kalyani Nagar, Pune",
    area: "Kalyani Nagar",
    lat: 18.5479,
    lng: 73.9,
    mode: "in_person",
    isFree: true,
    organizer: "GDG Pune",
    speakers: [
      { name: "Aditi Rao", title: "ML Engineer, Google Developer Expert" },
      { name: "Rohan Deshpande", title: "Founder, AgentForge" },
    ],
    category: "meetup",
    topics: ["GenAI", "Agentic AI", "RAG"],
    imageUrl: "https://picsum.photos/seed/gdg-pune-genai/800/450",
    primaryUrl: "https://gdg.community.dev/events/details/google-gdg-pune-presents-genai-meetup/",
    fingerprint: "gdg pune building with gemini genai|2026-12-13|kalyani nagar",
  },
  {
    slug: "pune-ai-group-llmops-workshop",
    title: "Pune AI Group: Hands-on LLMOps Workshop",
    description:
      "A half-day workshop on productionizing LLM apps — evaluation harnesses, prompt versioning, observability with LangSmith, and cost-aware routing. Bring a laptop.",
    startAt: new Date("2026-12-17T04:00:00Z"),
    endAt: new Date("2026-12-17T09:00:00Z"),
    venueName: "WeWork Futura",
    address: "Magarpatta City, Pune",
    area: "Magarpatta",
    lat: 18.5158,
    lng: 73.9298,
    mode: "in_person",
    isFree: false,
    priceText: "₹499",
    organizer: "Pune AI Group",
    speakers: [{ name: "Neha Kulkarni", title: "MLOps Lead, Persistent Systems" }],
    category: "workshop",
    topics: ["MLOps", "LLMs", "AI for Business"],
    imageUrl: "https://picsum.photos/seed/pune-ai-llmops/800/450",
    primaryUrl: "https://www.meetup.com/pune-ai-group/events/",
    almostFull: true,
    fingerprint: "pune ai group llmops workshop|2026-12-17|magarpatta",
  },
  {
    slug: "women-in-ml-ds-pune-december-circle",
    title: "Women in ML & DS Pune: December Circle",
    description:
      "Monthly community circle for women in machine learning and data science — paper discussion on multimodal retrieval, career roundtable, and mentorship matching.",
    startAt: new Date("2026-12-11T13:00:00Z"),
    endAt: new Date("2026-12-11T15:30:00Z"),
    venueName: "Online (Zoom)",
    address: "Online",
    area: "Online",
    lat: 18.5204,
    lng: 73.8567,
    mode: "online",
    isFree: true,
    organizer: "Women in ML & DS Pune",
    speakers: [{ name: "Dr. Priya Menon", title: "Research Scientist, Qualcomm AI Research" }],
    category: "meetup",
    topics: ["ML", "Data Science", "Computer Vision"],
    imageUrl: "https://picsum.photos/seed/wimlds-pune/800/450",
    primaryUrl: "https://www.meetup.com/women-in-ml-ds-pune/events/",
    fingerprint: "women in ml ds pune december circle|2026-12-11|online",
  },
  {
    slug: "ai-tinkerers-pune-agentic-demo-night",
    title: "AI Tinkerers Pune: Agentic Demo Night",
    description:
      "Builders demo their weekend AI agent projects live — browser agents, voice agents, and multi-agent orchestration. Audience votes for the most useful hack.",
    startAt: new Date("2026-12-20T14:00:00Z"),
    endAt: new Date("2026-12-20T17:00:00Z"),
    venueName: "91springboard",
    address: "Baner Road, Pune",
    area: "Baner",
    lat: 18.5642,
    lng: 73.7769,
    mode: "in_person",
    isFree: true,
    organizer: "AI Tinkerers Pune",
    speakers: [{ name: "Community demos", title: "Various builders" }],
    category: "meetup",
    topics: ["Agentic AI", "GenAI"],
    imageUrl: "https://picsum.photos/seed/ai-tinkerers-pune/800/450",
    primaryUrl: "https://aitinkerers.org/p/pune",
    fingerprint: "ai tinkerers pune agentic demo night|2026-12-20|baner",
  },
  {
    slug: "pune-tech-community-mlops-conf-2027",
    title: "Pune Tech Community: MLOps & Platform Engineering Conference",
    description:
      "Full-day conference with tracks on MLOps, data platforms, and applied AI case studies from Pune-based product companies. Includes hiring booths.",
    startAt: new Date("2027-01-24T03:30:00Z"),
    endAt: new Date("2027-01-24T11:30:00Z"),
    venueName: "JW Marriott Pune",
    address: "Senapati Bapat Road, Pune",
    area: "Shivajinagar",
    lat: 18.5308,
    lng: 73.8369,
    mode: "in_person",
    isFree: false,
    priceText: "₹1,999",
    organizer: "Pune Tech Community",
    speakers: [
      { name: "Vikram Joshi", title: "VP Engineering, Druva" },
      { name: "Sana Shaikh", title: "Head of Data, Fractal Analytics" },
    ],
    category: "conference",
    topics: ["MLOps", "Cloud AI", "AI for Business"],
    imageUrl: "https://picsum.photos/seed/pune-tech-mlops-conf/800/450",
    primaryUrl: "https://allevents.in/pune/mlops-conference",
    registrationDeadline: new Date("2027-01-17T18:30:00Z"),
    fingerprint: "pune tech community mlops platform engineering conference|2027-01-24|shivajinagar",
  },
  {
    slug: "calyon-ai-hackathon-hinjewadi",
    title: "Calyon AI Hackathon: Agents for Good",
    description:
      "24-hour hackathon building AI agents for civic and social-impact use cases. Mentors from local startups, free food, and prizes for top three teams.",
    startAt: new Date("2027-01-10T03:00:00Z"),
    endAt: new Date("2027-01-11T03:00:00Z"),
    venueName: "Rajiv Gandhi Infotech Park",
    address: "Hinjewadi Phase 1, Pune",
    area: "Hinjewadi",
    lat: 18.5913,
    lng: 73.7389,
    mode: "in_person",
    isFree: true,
    organizer: "Calyon AI",
    speakers: [{ name: "Mentors panel", title: "Local AI founders" }],
    category: "hackathon",
    topics: ["Agentic AI", "AI for Business"],
    imageUrl: "https://picsum.photos/seed/calyon-ai-hackathon/800/450",
    primaryUrl: "https://unstop.com/hackathons/calyon-ai-hackathon",
    almostFull: true,
    fingerprint: "calyon ai hackathon agents for good|2027-01-10|hinjewadi",
  },
  {
    slug: "coep-aitech-fest-ai-track-2027",
    title: "COEP AI-Tech Fest: AI & Robotics Track",
    description:
      "College tech fest track with student paper presentations on computer vision and robotics, plus an industry keynote on AI safety in autonomous systems.",
    startAt: new Date("2027-02-06T04:30:00Z"),
    endAt: new Date("2027-02-06T10:00:00Z"),
    venueName: "College of Engineering Pune",
    address: "Shivajinagar, Pune",
    area: "Shivajinagar",
    lat: 18.5293,
    lng: 73.8553,
    mode: "in_person",
    isFree: true,
    organizer: "COEP Student Council",
    speakers: [{ name: "Dr. Ashish Patil", title: "Professor, Robotics, COEP" }],
    category: "college_fest",
    topics: ["Computer Vision", "Robotics", "AI Security"],
    imageUrl: "https://picsum.photos/seed/coep-aitech-fest/800/450",
    primaryUrl: "https://coeptechfest.org/ai-track",
    fingerprint: "coep ai tech fest ai robotics track|2027-02-06|shivajinagar",
  },
  {
    slug: "opensearch-pune-vector-search-seminar",
    title: "OpenSearch Pune: Vector Search in Production",
    description:
      "Seminar on running hybrid vector + keyword search at scale with OpenSearch, covering ANN index tuning and cost trade-offs for RAG applications.",
    startAt: new Date("2026-12-27T12:30:00Z"),
    endAt: new Date("2026-12-27T14:30:00Z"),
    venueName: "Persistent Systems Campus",
    address: "Senapati Bapat Road, Pune",
    area: "Shivajinagar",
    lat: 18.5276,
    lng: 73.8402,
    mode: "hybrid",
    isFree: true,
    organizer: "OpenSearch Pune",
    speakers: [{ name: "Kiran Bhosale", title: "Search Infra Engineer, Persistent" }],
    category: "seminar",
    topics: ["RAG", "Cloud AI"],
    imageUrl: "https://picsum.photos/seed/opensearch-pune/800/450",
    primaryUrl: "https://www.meetup.com/opensearch-pune/events/",
    fingerprint: "opensearch pune vector search in production|2026-12-27|shivajinagar",
  },
  {
    slug: "ai-bharath-club-webinar-prompt-engineering",
    title: "AI.Bharath.CLUB Webinar: Advanced Prompt Engineering",
    description:
      "Live webinar on advanced prompting patterns — chain-of-thought, self-consistency, and structured output techniques for production LLM apps.",
    startAt: new Date("2026-12-09T14:00:00Z"),
    endAt: new Date("2026-12-09T15:30:00Z"),
    venueName: "Online (YouTube Live)",
    address: "Online",
    area: "Online",
    lat: 18.5204,
    lng: 73.8567,
    mode: "online",
    isFree: true,
    organizer: "AI.Bharath.CLUB",
    speakers: [{ name: "Omkar Jadhav", title: "AI Educator" }],
    category: "webinar",
    topics: ["GenAI", "Prompt Engineering"],
    imageUrl: "https://picsum.photos/seed/ai-bharath-webinar/800/450",
    primaryUrl: "https://www.ai.bharath.club/webinars/prompt-engineering",
    fingerprint: "ai bharath club webinar advanced prompt engineering|2026-12-09|online",
  },
  {
    slug: "pune-user-group-ai-networking-mixer",
    title: "Pune User Group: AI Builders Networking Mixer",
    description:
      "Casual evening mixer for AI builders, founders, and engineers in Pune. No talks — just structured introductions and open conversation over drinks.",
    startAt: new Date("2026-12-19T13:30:00Z"),
    endAt: new Date("2026-12-19T16:00:00Z"),
    venueName: "The Daily Bar & Kitchen",
    address: "Koregaon Park, Pune",
    area: "Koregaon Park",
    lat: 18.5362,
    lng: 73.8938,
    mode: "in_person",
    isFree: false,
    priceText: "₹300 (cover charge)",
    organizer: "Pune User Group",
    speakers: [],
    category: "networking",
    topics: ["AI for Business"],
    imageUrl: "https://picsum.photos/seed/pune-user-group-mixer/800/450",
    primaryUrl: "https://www.meetup.com/pune-user-group/events/",
    fingerprint: "pune user group ai builders networking mixer|2026-12-19|koregaon park",
  },
]

async function main(): Promise<void> {
  for (const event of seedEvents) {
    const { registrationDeadline, almostFull, ...rest } = event

    await prisma.event.upsert({
      where: { slug: event.slug },
      create: {
        ...rest,
        registrationDeadline: registrationDeadline ?? null,
        almostFull: almostFull ?? false,
        aiConfidence: 0.95,
      },
      update: {
        ...rest,
        registrationDeadline: registrationDeadline ?? null,
        almostFull: almostFull ?? false,
      },
    })
  }

  console.log(`Seeded ${seedEvents.length} events.`)
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
