import { z } from "zod"

const configSchema = z.object({
  publicCrxKey: z.string().optional(),
  oAuthClientId: z.string(),
  apiUrl: z.string()
})

export const config = configSchema.parse({
  publicCrxKey: process.env.PLASMO_PUBLIC_CRX_PUBLIC_KEY,
  oAuthClientId: process.env.PLASMO_PUBLIC_OAUTH_CLIENT_ID,
  apiUrl: process.env.PLASMO_PUBLIC_API_URL
})
