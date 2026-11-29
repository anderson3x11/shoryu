// Top 8 results graphic (/top8): the state is small enough to live in the image URL
// (/api/top8?d=<base64url JSON>), which makes every graphic a shareable, cacheable link.
import { CHARACTERS } from '@/lib/constants/characters'

export interface Top8Player {
  name: string
  char: string      // character slug, '' for none
  country: string   // ISO 3166-1 alpha-2, '' for none
}

export interface Top8State {
  event: string
  date: string
  location: string
  entrants: string
  accent: string
  background: string
  players: Top8Player[]   // always 8, in placement order
}

/** Placement shown for each slot (double elimination ties 5th and 7th). */
export const PLACEMENTS = [1, 2, 3, 4, 5, 5, 7, 7]

export const DEFAULT_TOP8: Top8State = {
  event: 'My Tournament',
  date: '',
  location: '',
  entrants: '',
  accent: '#fbbf24',
  background: '#0a0a0b',
  players: PLACEMENTS.map((_, i) => ({ name: `Player ${i + 1}`, char: '', country: '' })),
}

const SLUGS = new Set(CHARACTERS.filter((c) => !c.hidden).map((c) => c.slug))
const str = (v: unknown, max: number, fallback = '') => (typeof v === 'string' ? v.slice(0, max) : fallback)
const hex = (v: unknown, fallback: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback)

/** Any client JSON -> a valid Top8State. */
export function sanitizeTop8(v: unknown): Top8State {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
  const list = Array.isArray(o.players) ? o.players : []
  return {
    event: str(o.event, 60, DEFAULT_TOP8.event),
    date: str(o.date, 30),
    location: str(o.location, 40),
    entrants: str(o.entrants, 10),
    accent: hex(o.accent, DEFAULT_TOP8.accent),
    background: hex(o.background, DEFAULT_TOP8.background),
    players: PLACEMENTS.map((_, i) => {
      const p = (list[i] && typeof list[i] === 'object' ? list[i] : {}) as Record<string, unknown>
      return {
        name: str(p.name, 30, DEFAULT_TOP8.players[i].name),
        char: typeof p.char === 'string' && SLUGS.has(p.char) ? p.char : '',
        country: typeof p.country === 'string' && /^[a-z]{2}$/i.test(p.country) ? p.country.toUpperCase() : '',
      }
    }),
  }
}

// Browser-safe (the builder encodes, the image route decodes on the server).
export function encodeTop8(s: Top8State): string {
  let bin = ''
  for (const b of new TextEncoder().encode(JSON.stringify(s))) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeTop8(d: string | null): Top8State {
  try {
    return sanitizeTop8(d ? JSON.parse(Buffer.from(d, 'base64url').toString('utf8')) : null)
  } catch {
    return DEFAULT_TOP8
  }
}
