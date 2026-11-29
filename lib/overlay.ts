// Tournament scoreboard overlay: the state an organizer edits on /overlay and the OBS browser
// source (/live/overlay/ID) renders. Stored as JSON in Supabase, so everything coming back from a
// client goes through sanitizeOverlay first.

export interface OverlayPlayer {
  name: string
  tag: string       // team / sponsor prefix, shown smaller before the name
  country: string   // ISO 3166-1 alpha-2, '' for none
  score: number
  bracket: '' | 'W' | 'L'  // grand finals: which side of the bracket the player comes from
}

export interface OverlayState {
  p1: OverlayPlayer
  p2: OverlayPlayer
  round: string     // "Winners Semis", "Grand Finals"...
  format: string    // "FT2", "FT3"...
  showFlags: boolean
  showTags: boolean
  countryStyle: 'flag' | 'code'  // flag image, or the two-letter code (JP, US) like broadcast overlays
  accent: string    // hex colors
  plate: string
  text: string
}

const player = (name: string): OverlayPlayer => ({ name, tag: '', country: '', score: 0, bracket: '' })

export const DEFAULT_OVERLAY: OverlayState = {
  p1: player('Player 1'),
  p2: player('Player 2'),
  round: 'Winners Round 1',
  format: 'FT2',
  showFlags: true,
  showTags: true,
  countryStyle: 'flag',
  accent: '#fbbf24',
  plate: '#0a0a0b',
  text: '#fafafa',
}

const str = (v: unknown, max: number, fallback = '') =>
  typeof v === 'string' ? v.slice(0, max) : fallback
const hex = (v: unknown, fallback: string) =>
  typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback

function sanitizePlayer(v: unknown, fallback: OverlayPlayer): OverlayPlayer {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
  const score = Number(o.score)
  return {
    name: str(o.name, 40, fallback.name),
    tag: str(o.tag, 16),
    country: typeof o.country === 'string' && /^[a-z]{2}$/i.test(o.country) ? o.country.toUpperCase() : '',
    score: Number.isInteger(score) && score >= 0 && score <= 99 ? score : 0,
    bracket: o.bracket === 'W' || o.bracket === 'L' ? o.bracket : '',
  }
}

/** Any client JSON -> a valid OverlayState (unknown fields dropped, bad values reset). */
export function sanitizeOverlay(v: unknown): OverlayState {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
  const d = DEFAULT_OVERLAY
  return {
    p1: sanitizePlayer(o.p1, d.p1),
    p2: sanitizePlayer(o.p2, d.p2),
    round: str(o.round, 40, d.round),
    format: str(o.format, 12, d.format),
    showFlags: typeof o.showFlags === 'boolean' ? o.showFlags : d.showFlags,
    showTags: typeof o.showTags === 'boolean' ? o.showTags : d.showTags,
    countryStyle: o.countryStyle === 'code' ? 'code' : 'flag',
    accent: hex(o.accent, d.accent),
    plate: hex(o.plate, d.plate),
    text: hex(o.text, d.text),
  }
}
