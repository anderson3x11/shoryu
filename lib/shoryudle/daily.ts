// Shoryudle's clock and dice. Every mode has one puzzle per UTC day, numbered from the epoch,
// and picks it by walking a list shuffled once with a fixed seed: the same puzzle for every
// player, and no repeat until the whole list has been used.
import { CHARACTERS, getCharacterImageUrl } from '@/lib/constants/characters'

const EPOCH = Date.UTC(2026, 0, 1)
const DAY_MS = 86_400_000

export const MODES = ['classic', 'splash', 'move', 'frames'] as const
export type Mode = (typeof MODES)[number]

/** Puzzle number of today (UTC), 0 on 2026-01-01. */
export function dayIndex(now = Date.now()): number {
  return Math.floor((now - EPOCH) / DAY_MS)
}

/** Seconds until the next puzzle (00:00 UTC). */
export function secondsUntilNext(now = Date.now()): number {
  return Math.max(0, Math.floor((EPOCH + (dayIndex(now) + 1) * DAY_MS - now) / 1000))
}

export const mod = (n: number, m: number) => ((n % m) + m) % m

/** Deterministic pseudo-random numbers in [0, 1) from a seed (an LCG: fast, good enough for games). */
export function random(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 0x100000000
  }
}

/** Fisher-Yates with a seeded generator. */
export function shuffle<T>(list: readonly T[], seed: number): T[] {
  const arr = [...list]
  const rand = random(seed)
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/** The current SF6 roster, guessable in the splash, move and frame data modes. */
export const SF6_ROSTER = CHARACTERS.filter((c) => !c.hidden)
  .map((c) => ({ id: c.slug, name: c.name, img: getCharacterImageUrl(c.slug) }))
  .sort((a, b) => a.name.localeCompare(b.name))
export type Fighter = (typeof SF6_ROSTER)[number]
