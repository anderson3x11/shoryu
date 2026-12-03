// Browser-side Shoryudle progress: today's guesses per mode and the lifetime stats, all in
// localStorage (no account). Every access is guarded: storage can be missing or full.
import type { Mode } from './daily'

export interface DayState {
  guesses: string[]   // character ids, or for frames the picked choice index of each question
  done: boolean
  won: boolean
}

export interface Stats {
  played: number
  wins: number
  streak: number
  best: number
  lastDay: number     // last day recorded, so a day only counts once
  dist: number[]      // classic/splash/move: wins by tries (last bucket = that many or more); frames: games by score
}

export const EMPTY_DAY: DayState = { guesses: [], done: false, won: false }
export const DIST_SIZE: Record<Mode, number> = { classic: 8, splash: 8, move: 8, frames: 6 }

const read = <T>(key: string): T | null => {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null } catch { return null }
}
const write = (key: string, v: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(v)) } catch {}
}

const dayKey = (mode: Mode, day: number) => `shoryudle-${mode}-${day}`

export function loadDay(mode: Mode, day: number): DayState {
  const saved = read<DayState>(dayKey(mode, day))
  if (saved) return saved
  // Today's Streetdle game carries over to Shoryudle's classic mode (same answer, same day).
  if (mode === 'classic') {
    const old = read<{ guessIds: string[]; won: boolean; gaveUp: boolean }>(`streetdle-v3-${day}`)
    if (old) return { guesses: old.guessIds, done: old.won || old.gaveUp, won: old.won }
  }
  return EMPTY_DAY
}

export function saveDay(mode: Mode, day: number, state: DayState) {
  write(dayKey(mode, day), state)
}

export function loadStats(mode: Mode): Stats {
  return read<Stats>(`shoryudle-stats-${mode}`) ?? { played: 0, wins: 0, streak: 0, best: 0, lastDay: -1, dist: Array(DIST_SIZE[mode]).fill(0) }
}

/** Records the end of a daily game. `bucket` is tries - 1 (or the frames score). */
export function recordResult(mode: Mode, day: number, won: boolean, bucket: number): Stats {
  const s = loadStats(mode)
  if (s.lastDay === day) return s
  const streak = won ? (s.lastDay === day - 1 ? s.streak + 1 : 1) : 0
  const dist = [...s.dist]
  if (won || mode === 'frames') dist[Math.min(bucket, dist.length - 1)]++
  const next: Stats = {
    played: s.played + 1,
    wins: s.wins + (won ? 1 : 0),
    streak,
    best: Math.max(s.best, streak),
    lastDay: day,
    dist,
  }
  write(`shoryudle-stats-${mode}`, next)
  return next
}

/** Modes already finished today, for the ticks on the mode tabs. */
export function doneToday(day: number): Set<Mode> {
  const done = new Set<Mode>()
  for (const m of ['classic', 'splash', 'move', 'frames'] as const) if (loadDay(m, day).done) done.add(m)
  return done
}
