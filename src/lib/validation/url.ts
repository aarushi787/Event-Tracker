import { z } from "zod"

// Plain z.string().url() accepts any scheme new URL() parses, including
// javascript:/data:/vbscript: — rendered as an <a href>, that's stored XSS.
// Restrict to http(s) for any URL a user submits that gets linked elsewhere.
export const httpUrlSchema = z.string().trim().url("Must be a valid URL").refine(
  (value) => {
    try {
      return ["http:", "https:"].includes(new URL(value).protocol)
    } catch {
      return false
    }
  },
  { message: "URL must start with http:// or https://" }
)
