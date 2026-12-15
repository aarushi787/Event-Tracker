import { z } from "zod"
import { httpUrlSchema } from "@/lib/validation/url"

export const noteSectionSchema = z.enum(["before", "after", "people"])

export const saveNoteSchema = z.object({
  eventId: z.string().min(1),
  section: noteSectionSchema,
  contentJson: z.string().min(1),
  contentText: z.string(),
  tags: z.string().optional().or(z.literal("")),
})

export const contactSchema = z.object({
  eventId: z.string().min(1),
  name: z.string().min(1, "Name is required").max(200),
  role: z.string().max(200).optional().or(z.literal("")),
  company: z.string().max(200).optional().or(z.literal("")),
  linkedinUrl: httpUrlSchema.optional().or(z.literal("")),
  followUpNote: z.string().max(2000).optional().or(z.literal("")),
})

export const actionItemSchema = z.object({
  eventId: z.string().optional().or(z.literal("")),
  text: z.string().min(1, "Text is required").max(500),
  dueDate: z.string().optional().or(z.literal("")),
})
