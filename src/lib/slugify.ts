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
