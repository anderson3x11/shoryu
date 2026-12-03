import { rateLimit } from '@/lib/rate-limit'
import { framePuzzle, movePuzzle } from '@/lib/shoryudle/puzzles'

// One Shoryudle puzzle: ?mode=move|frames&seed=N. The daily puzzle uses the day number as seed,
// practice a random one. A seed always gives the same puzzle, so responses cache forever.
export async function GET(req: Request) {
  const limited = rateLimit(req)
  if (limited) return limited
  const url = new URL(req.url)
  const seed = Number(url.searchParams.get('seed'))
  if (!Number.isSafeInteger(seed) || seed < 0) return Response.json({ error: 'bad seed' }, { status: 400 })
  const mode = url.searchParams.get('mode')
  const data = mode === 'move' ? movePuzzle(seed) : mode === 'frames' ? framePuzzle(seed) : null
  if (!data) return Response.json({ error: 'bad mode' }, { status: 400 })
  return Response.json(data, { headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } })
}
