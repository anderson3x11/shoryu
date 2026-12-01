import { createHash, timingSafeEqual } from 'node:crypto'
import { rateLimit } from '@/lib/rate-limit'
import { checkCookie, getSessionCookie, saveSessionCookie } from '@/lib/buckler/auth'

// Buckler session cookie admin (page /a9, deliberately vague). Guarded by CRON_SECRET, sent as a
// Bearer token.
function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const given = req.headers.get('authorization')?.replace(/^Bearer /, '') ?? ''
  const h = (s: string) => createHash('sha256').update(s).digest()
  return timingSafeEqual(h(given), h(secret))
}

// Status of the cookie in use.
export async function GET(req: Request) {
  const limited = rateLimit(req)
  if (limited) return limited
  if (!authorized(req)) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  const cookie = await getSessionCookie()
  if (!cookie) return Response.json({ valid: false, expiresAt: null })
  return Response.json(await checkCookie(cookie))
}

// Replaces the cookie; only saved if Buckler accepts it.
export async function POST(req: Request) {
  const limited = rateLimit(req)
  if (limited) return limited
  if (!authorized(req)) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json().catch(() => null) as { cookie?: unknown } | null
  if (typeof body?.cookie !== 'string') return Response.json({ error: 'cookie missing' }, { status: 400 })
  const status = await saveSessionCookie(body.cookie)
  return Response.json(status, { status: status.valid ? 200 : 422 })
}
