import { Prisma } from "@/generated/prisma/client"
import { prisma } from "@/lib/prisma"

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80)
}

export async function generateUniqueSlug(title: string, startAt: Date): Promise<string> {
  const base = slugify(title) || "event"
  const dateSuffix = startAt.toISOString().slice(0, 10)
  let candidate = `${base}-${dateSuffix}`
  let attempt = 1

  while (await prisma.event.findUnique({ where: { slug: candidate } })) {
    attempt += 1
    candidate = `${base}-${dateSuffix}-${attempt}`
  }

  return candidate
}

const MAX_SLUG_CREATE_ATTEMPTS = 5

function isUniqueSlugViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002" &&
    (error.meta?.target as string[] | undefined)?.includes("slug") === true
  )
}

// Two concurrent writers can both pass generateUniqueSlug's check for the same
// candidate before either insert completes. This retries with a fresh slug
// (not just the earlier candidate) instead of letting the unique-constraint
// violation crash the caller.
export async function createEventWithUniqueSlug<T>(
  title: string,
  startAt: Date,
  create: (slug: string) => Promise<T>
): Promise<T> {
  for (let attempt = 1; attempt <= MAX_SLUG_CREATE_ATTEMPTS; attempt++) {
    const slug = await generateUniqueSlug(title, startAt)
    try {
      return await create(slug)
    } catch (error) {
      if (!isUniqueSlugViolation(error) || attempt === MAX_SLUG_CREATE_ATTEMPTS) {
        throw error
      }
    }
  }
  throw new Error("Could not generate a unique slug after several attempts.")
}
