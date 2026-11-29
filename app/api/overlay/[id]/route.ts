import { rateLimit } from '@/lib/rate-limit'
import { sanitizeOverlay } from '@/lib/overlay'
import { getOverlay, updateOverlay } from '@/lib/supabase/overlays'

const isId = (id: string) => /^[A-Za-z0-9_-]{12}$/.test(id)

// Read by the OBS browser source every couple of seconds: never cached, and no per-client rate
// limit (one organizer's PC can run several sources), it is a single primary-key lookup.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isId(id)) return Response.json({ error: 'bad id' }, { status: 400 })
  const overlay = await getOverlay(id)
  if (!overlay) return Response.json({ error: 'not found' }, { status: 404 })
  return Response.json(overlay, { headers: { 'Cache-Control': 'no-store' } })
}

// Saves the organizer's edits. The secret key travels in a header, never in a URL.
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const limited = rateLimit(req)
  if (limited) return limited
  const { id } = await params
  const key = req.headers.get('x-overlay-key') ?? ''
  if (!isId(id) || !key) return Response.json({ error: 'bad request' }, { status: 400 })
  const body = await req.json().catch(() => null)
  const ok = await updateOverlay(id, key, sanitizeOverlay(body))
  return ok ? Response.json({ ok: true }) : Response.json({ error: 'not found or wrong key' }, { status: 403 })
}
