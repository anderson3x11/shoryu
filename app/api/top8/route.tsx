import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { rateLimit } from '@/lib/rate-limit'
import { decodeTop8, PLACEMENTS, type Top8Player, type Top8State } from '@/lib/top8'
import { flagImageUrl } from '@/lib/constants/flags'
import FOCUS from '@/lib/data/art-focus.json'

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

// Satori can't shrink text to fit, so text widths are estimated from the title font's advance
// widths (per 1000 em, extracted once from CityBrawlersBoldCaps.otf). Glyphs it lacks render in
// satori's fallback font: CJK is about 1 em wide, anything else about 0.65 em.
const GLYPHS = " !\"#$%&()+,-./0123456789:;=?ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz¡¿ÀÁÄÇÈÉËÌÍÏÑÒÓÖÙÚÜàáãçèéëìíïñòóöøùúûüÿ"
const ADVANCE = [175,125,299,510,277,322,393,225,225,345,120,255,119,319,278,159,276,277,297,277,279,287,295,279,119,120,255,238,295,291,295,294,284,251,295,288,125,293,293,249,332,297,295,295,343,293,294,294,294,319,470,387,292,261,479,295,291,295,294,284,251,295,288,125,293,293,249,332,297,295,295,343,293,294,294,294,319,470,387,292,261,125,238,295,295,295,295,284,284,284,200,197,270,300,295,295,295,296,296,296,295,295,295,295,284,284,284,200,197,270,300,295,295,295,30,296,296,30,296,30]
function advance(ch: string): number {
  const i = GLYPHS.indexOf(ch)
  if (i >= 0 && ADVANCE[i] >= 100) return ADVANCE[i]
  return ch.codePointAt(0)! >= 0x2e80 ? 1000 : 650
}

/** Largest font size, up to `size`, at which `text` fits in `maxW` px. Names are never cut. */
function fit(text: string, size: number, maxW: number, spacing = 0): number {
  const glyphs = [...text]
  const em = glyphs.reduce((w, ch) => w + advance(ch), 0) / 1000
  if (!em) return size
  // 2% margin: rasterizing rounds a little.
  return Math.min(size, Math.floor(((maxW * 0.98) - spacing * glyphs.length) / em))
}

// Text on a user color: dark on light colors, light on dark ones.
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ink = (bg: string) => (luminance(bg) > 0.55 ? '#0a0a0b' : '#fafafa')

// Frames the character (from scripts/art-focus.ts) instead of the whole art: centered on its body,
// its height filling the card, but no wider than the card plus a little (limbs may bleed off).
// The arts are transparent, so any uncovered edge just shows the card's background.
function frame(slug: string, w: number, h: number) {
  const f = (FOCUS as Record<string, { w: number; h: number; box: number[]; cx: number }>)[slug] ?? { w: 1000, h: 1000, box: [0, 0, 1, 1], cx: 0.5 }
  const [x0, y0, x1, y1] = f.box
  const scale = Math.min((h * 0.94) / ((y1 - y0) * f.h), (w * 1.1) / ((x1 - x0) * f.w))
  return {
    width: f.w * scale,
    height: f.h * scale,
    left: w / 2 - f.cx * f.w * scale,
    // A wide pose ends up shorter than the card: center it vertically rather than leave the bottom empty.
    top: Math.max(h * 0.03, (h - (y1 - y0) * f.h * scale) / 2) - y0 * f.h * scale,
  }
}

function Card({ p, place, src, w, h, big, s }: {
  p: Top8Player; place: number; src: string | null; w: number; h: number; big: boolean; s: Top8State
}) {
  const pad = big ? 32 : 18
  const flagW = big ? 56 : 34
  const GAP = 14
  const nameW = w - 2 * pad - (p.country ? flagW + GAP : 0)
  return (
    <div style={{ position: 'relative', display: 'flex', width: w, height: h, overflow: 'hidden', background: '#18181b', borderBottom: `6px solid ${s.accent}` }}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" style={{ position: 'absolute', ...frame(p.char, w, h) }} />
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: h * 0.55, display: 'flex', backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0.9))' }} />
      <div style={{ position: 'absolute', top: 0, left: 0, display: 'flex', padding: big ? '10px 26px' : '6px 16px', background: s.accent, color: ink(s.accent), fontSize: big ? 96 : 52, lineHeight: 1 }}>
        {place}
      </div>
      <div style={{ position: 'absolute', left: pad, right: pad, bottom: big ? 30 : 16, display: 'flex', alignItems: 'center', gap: GAP }}>
        {p.country && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={flagImageUrl(p.country)} alt="" width={flagW} height={big ? 42 : 25} style={{ flexShrink: 0 }} />
        )}
        <div style={{ display: 'flex', color: '#fafafa', fontSize: fit(p.name, big ? 72 : 38, nameW), lineHeight: 1, whiteSpace: 'nowrap' }}>{p.name}</div>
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
  const rowA = { y: 210, h: (H - 40 - 210 - gap) / 2, w: (rightW - 2 * gap) / 3 }
  const rowB = { y: rowA.y + rowA.h + gap, h: H - 40 - (rowA.y + rowA.h + gap), w: (rightW - 3 * gap) / 4 }
  const text = ink(s.background)
  const muted = text === '#fafafa' ? '#a1a1aa' : '#52525b'
  const sub = [s.date, s.location, s.entrants && `${s.entrants} entrants`].filter(Boolean).join('  ·  ')

  const image = new ImageResponse(
    (
      <div style={{ width: W, height: H, display: 'flex', position: 'relative', background: s.background, fontFamily: 'Title', color: text }}>
        <div style={{ position: 'absolute', left, top: 40, display: 'flex' }}>
          <Card p={s.players[0]} place={PLACEMENTS[0]} src={arts[0]} w={rightX - left - 30} h={H - 80} big s={s} />
        </div>

        <div style={{ position: 'absolute', left: rightX, top: 40, width: rightW, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {s.event && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 80 }}>
              <div style={{ width: 16, height: 74, background: s.accent, transform: 'skewX(-12deg)', display: 'flex' }} />
              <div style={{ display: 'flex', fontSize: fit(s.event, 80, rightW - 36, 3), lineHeight: 1, letterSpacing: 3, whiteSpace: 'nowrap' }}>{s.event}</div>
            </div>
          )}
          {sub && <div style={{ display: 'flex', fontSize: fit(sub, 30, rightW - 36, 2), color: muted, letterSpacing: 2, paddingLeft: 36, whiteSpace: 'nowrap' }}>{sub}</div>}
        </div>

        <div style={{ position: 'absolute', left: rightX, top: rowA.y, display: 'flex', gap }}>
          {[1, 2, 3].map((i) => <Card key={i} p={s.players[i]} place={PLACEMENTS[i]} src={arts[i]} w={rowA.w} h={rowA.h} big={false} s={s} />)}
        </div>
        <div style={{ position: 'absolute', left: rightX, top: rowB.y, display: 'flex', gap }}>
          {[4, 5, 6, 7].map((i) => <Card key={i} p={s.players[i]} place={PLACEMENTS[i]} src={arts[i]} w={rowB.w} h={rowB.h} big={false} s={s} />)}
        </div>

        <div style={{ position: 'absolute', right: 40, bottom: 10, display: 'flex', fontSize: 20, color: muted, letterSpacing: 2 }}>SHORYU.SITE</div>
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
