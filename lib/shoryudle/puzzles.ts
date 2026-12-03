// Server-side puzzles for the modes built on SuperCombo's frame data (lib/data/supercombo), too
// big to ship to the browser: the client asks /api/shoryudle for one puzzle at a time.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { mod, random, shuffle } from './daily'

interface ScMove {
  group: string; input: string; name: string; img: string
  startup: string; active: string; recovery: string; blockAdv: string; hitAdv: string
}

const DIR = join(process.cwd(), 'lib', 'data', 'supercombo')
const WIKI = 'https://wiki.supercombo.gg'

let cache: { slug: string; moves: ScMove[] }[] | null = null
function roster() {
  cache ??= readdirSync(DIR).filter((f) => f.endsWith('.json')).sort().map((f) => ({
    slug: f.replace('.json', ''),
    moves: (JSON.parse(readFileSync(join(DIR, f), 'utf8')) as { moves: ScMove[] }).moves,
  }))
  return cache
}

// --- Move mode: whose special or super is this? ---------------------------------------------

export interface MovePuzzle { answer: string; name: string; input: string; img: string }

let movePool: MovePuzzle[] | null = null
function moves(): MovePuzzle[] {
  if (!movePool) {
    const all: MovePuzzle[] = []
    for (const c of roster()) {
      const seen = new Set<string>()
      for (const m of c.moves) {
        // One entry per picture: the strengths of a special often share it.
        if ((m.group !== 'special' && m.group !== 'super') || !m.img || seen.has(m.img)) continue
        seen.add(m.img)
        all.push({ answer: c.slug, name: m.name, input: m.input, img: WIKI + m.img })
      }
    }
    // Shuffled once and walked day by day; characters with many moves still come up more
    // often, which is fine.
    movePool = shuffle(all, 0x2b1d)
  }
  return movePool
}

export function movePuzzle(seed: number): MovePuzzle {
  const pool = moves()
  return pool[mod(seed, pool.length)]
}

// --- Frame data mode: 5 questions a day, "which of these moves has these frames?" -----------

export interface FrameChoice { name: string; input: string }
export interface FrameQuestion {
  character: string
  startup: string; active: string; recovery: string; onBlock: string; onHit: string
  choices: FrameChoice[]   // 4 moves of the same character, in random order
  answer: number           // index of the right one in choices
}

const lead = (v: string) => v.match(/^[+-]?\d+/)?.[0] ?? null
// A move's frame data signature: two moves with the same one can't be told apart.
const sig = (m: ScMove) => `${m.startup}|${lead(m.blockAdv)}|${m.active}`

function playable(m: ScMove) {
  return (m.group === 'normal' || m.group === 'special') && /^\d+$/.test(m.startup) && lead(m.blockAdv) !== null
}

export const FRAME_QUESTIONS = 5

export function framePuzzle(seed: number): FrameQuestion[] {
  const rand = random(seed * 7919 + 17)
  const chars = shuffle(roster().filter((c) => c.moves.filter(playable).length >= 4), seed * 31 + 7)
  const questions: FrameQuestion[] = []
  for (const c of chars) {
    if (questions.length === FRAME_QUESTIONS) break
    const pool = shuffle(c.moves.filter(playable), Math.floor(rand() * 2 ** 31))
    // Decoys must differ from the answer and from each other in name and in frame data.
    const picked: ScMove[] = []
    for (const m of pool) {
      if (picked.some((p) => p.name === m.name || sig(p) === sig(m))) continue
      picked.push(m)
      if (picked.length === 4) break
    }
    if (picked.length < 4) continue
    const [target] = picked
    const choices = shuffle(picked, Math.floor(rand() * 2 ** 31))
    questions.push({
      character: c.slug,
      startup: target.startup,
      active: target.active,
      recovery: target.recovery,
      onBlock: target.blockAdv,
      onHit: target.hitAdv,
      choices: choices.map((m) => ({ name: m.name, input: m.input })),
      answer: choices.indexOf(target),
    })
  }
  return questions
}
