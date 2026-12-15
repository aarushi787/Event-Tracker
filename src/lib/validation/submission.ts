import { z } from "zod"
import { httpUrlSchema } from "@/lib/validation/url"

export const submissionSchema = z
  .object({
    title: z.string().trim().min(3, "Title is too short").max(200),
    description: z.string().trim().max(5000).optional().or(z.literal("")),
    startAt: z.string().refine((value) => !Number.isNaN(Date.parse(value)), "Invalid start date/time"),
    endAt: z
      .string()
      .refine((value) => value === "" || !Number.isNaN(Date.parse(value)), "Invalid end date/time")
      .optional()
      .or(z.literal("")),
    venueName: z.string().trim().max(200).optional().or(z.literal("")),
    address: z.string().trim().max(300).optional().or(z.literal("")),
    mode: z.enum(["in_person", "online", "hybrid"]),
    isFree: z.boolean(),
    priceText: z.string().trim().max(100).optional().or(z.literal("")),
    organizer: z.string().trim().max(200).optional().or(z.literal("")),
    primaryUrl: httpUrlSchema,
    submitterEmail: z.string().trim().email().optional().or(z.literal("")),
  })
  .refine(
    (data) => data.endAt === "" || !data.endAt || new Date(data.endAt) > new Date(data.startAt),
    { message: "End time must be after start time", path: ["endAt"] }
  )

export type SubmissionInput = z.infer<typeof submissionSchema>
