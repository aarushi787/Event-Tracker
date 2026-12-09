import { z } from "zod"

export const personalEventSchema = z
  .object({
    title: z.string().min(1, "Title is required").max(200),
    startAt: z.string().min(1, "Start time is required"),
    endAt: z.string().min(1, "End time is required"),
    location: z.string().max(200).optional().or(z.literal("")),
    notes: z.string().max(2000).optional().or(z.literal("")),
    color: z.string().max(20).optional().or(z.literal("")),
  })
  .refine((data) => new Date(data.endAt) > new Date(data.startAt), {
    message: "End time must be after start time",
    path: ["endAt"],
  })

export type PersonalEventInput = z.infer<typeof personalEventSchema>
