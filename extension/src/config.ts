import { z } from "zod"

const configSchema = z.object({
  publicCrxKey: z.string(),
  oAuthClientId: z.string()
})

export const config = configSchema.parse({
  publicCrxKey: process.env.PLASMO_PUBLIC_CRX_PUBLIC_KEY,
  oAuthClientId: process.env.PLASMO_PUBLIC_OAUTH_CLIENT_ID
})
