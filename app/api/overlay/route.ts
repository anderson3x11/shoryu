import { rateLimit } from '@/lib/rate-limit'
import { sanitizeOverlay } from '@/lib/overlay'
import { createOverlay } from '@/lib/supabase/overlays'

// Creates an overlay and returns its public id (for the OBS source) and secret edit key.
export async function POST(req: Request) {
  const limited = rateLimit(req)
  if (limited) return limited
  const body = await req.json().catch(() => null)
  const created = await createOverlay(sanitizeOverlay(body))
  if (!created) return Response.json({ error: 'could not create overlay' }, { status: 500 })
  return Response.json(created)
}
