import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { rateLimit } from '@/lib/rate-limit'
import { decodeTop8, PLACEMENTS, type Top8Player, type Top8State } from '@/lib/top8'
import { flagImageUrl } from '@/lib/constants/flags'

// The Top 8 graphic as a 1920x1080 PNG, rendered from the state in ?d= (see lib/top8.ts).
// The same URL is the builder's preview and, with &download=1, the file to save.
const W = 1920
const H = 1080
const PUBLIC = join(process.cwd(), 'public')

const titleFont = readFile(join(PUBLIC, 'fonts', 'CityBrawlersBoldCaps.otf'))

// Full character art, read once per character and kept as a data URL.
// ponytail: ~500 KB per PNG and 8 per image make renders take a few seconds; serve downscaled
// copies if this becomes popular.
const artCache = new Map<string, Promise<string>>()
function art(slug: string): Promise<string> {
  if (!artCache.has(slug)) {
    artCache.set(slug, readFile(join(PUBLIC, 'characters', 'full', `${slug}.png`))
      .then((b) => `data:image/png;base64,${b.toString('base64')}`))
  }
  return artCache.get(slug)!
}

function Card({ p, place, src, w, h, big, s }: {
  p: Top8Player; place: number; src: string | null; w: number; h: number; big: boolean; s: Top8State
}) {
  return (
    <div style={{ position: 'relative', display: 'flex', width: w, height: h, overflow: 'hidden', background: '#18181b', borderBottom: `6px solid ${s.accent}` }}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" width={w} height={h} style={{ position: 'absolute', top: 0, left: 0, width: w, height: h, objectFit: 'cover', objectPosition: 'top' }} />
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: h * 0.55, display: 'flex', backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0.9))' }} />
      <div style={{ position: 'absolute', top: 0, left: 0, display: 'flex', padding: big ? '10px 26px' : '6px 16px', background: s.accent, color: s.background, fontSize: big ? 96 : 52, lineHeight: 1 }}>
        {place}
      </div>
      <div style={{ position: 'absolute', left: big ? 32 : 18, right: big ? 32 : 18, bottom: big ? 30 : 16, display: 'flex', alignItems: 'center', gap: 14 }}>
        {p.country && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={flagImageUrl(p.country)} alt="" width={big ? 56 : 34} height={big ? 42 : 25} style={{ flexShrink: 0 }} />
        )}
        <div style={{ display: 'flex', color: '#fafafa', fontSize: big ? 72 : 38, lineHeight: 1, overflow: 'hidden', whiteSpace: 'nowrap' }}>{p.name}</div>
      </div>
    </div>
  )
}

export async function GET(req: Request) {
  const limited = rateLimit(req)
  if (limited) return limited
  const url = new URL(req.url)
  const s = decodeTop8(url.searchParams.get('d'))
  const arts = await Promise.all(s.players.map((p) => (p.char ? art(p.char).catch(() => null) : null)))

  const left = 40, gap = 20, rightX = 700, rightW = W - rightX - 40
  const rowA = { y: 210, h: 400, w: (rightW - 2 * gap) / 3 }
  const rowB = { y: rowA.y + rowA.h + gap, h: H - 40 - (rowA.y + rowA.h + gap) - 30, w: (rightW - 3 * gap) / 4 }
  const sub = [s.date, s.location, s.entrants && `${s.entrants} entrants`].filter(Boolean).join('  ·  ')

  const image = new ImageResponse(
    (
      <div style={{ width: W, height: H, display: 'flex', position: 'relative', background: s.background, fontFamily: 'Title', color: '#fafafa' }}>
        <div style={{ position: 'absolute', left, top: 40, display: 'flex' }}>
          <Card p={s.players[0]} place={PLACEMENTS[0]} src={arts[0]} w={rightX - left - 30} h={H - 80} big s={s} />
        </div>

        <div style={{ position: 'absolute', left: rightX, top: 40, width: rightW, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 16, height: 74, background: s.accent, transform: 'skewX(-12deg)', display: 'flex' }} />
            <div style={{ display: 'flex', fontSize: 80, lineHeight: 1, letterSpacing: 3, whiteSpace: 'nowrap', overflow: 'hidden' }}>{s.event}</div>
          </div>
          {sub && <div style={{ display: 'flex', fontSize: 30, color: '#a1a1aa', letterSpacing: 2, paddingLeft: 36 }}>{sub}</div>}
        </div>

        <div style={{ position: 'absolute', left: rightX, top: rowA.y, display: 'flex', gap }}>
          {[1, 2, 3].map((i) => <Card key={i} p={s.players[i]} place={PLACEMENTS[i]} src={arts[i]} w={rowA.w} h={rowA.h} big={false} s={s} />)}
        </div>
        <div style={{ position: 'absolute', left: rightX, top: rowB.y, display: 'flex', gap }}>
          {[4, 5, 6, 7].map((i) => <Card key={i} p={s.players[i]} place={PLACEMENTS[i]} src={arts[i]} w={rowB.w} h={rowB.h} big={false} s={s} />)}
        </div>

        <div style={{ position: 'absolute', right: 40, bottom: 14, display: 'flex', fontSize: 22, color: '#71717a', letterSpacing: 2 }}>SHORYU.SITE</div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [{ name: 'Title', data: await titleFont, weight: 400, style: 'normal' }],
      headers: {
        // The URL holds the whole state, so a given URL always renders the same image.
        'Cache-Control': 'public, max-age=31536000, immutable',
        ...(url.searchParams.has('download') && { 'Content-Disposition': 'attachment; filename="top8.png"' }),
      },
    },
  )
  return image
}
