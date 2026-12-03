'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Lock } from 'lucide-react'
import { useT } from '@/lib/i18n/context'
import { fill } from '@/lib/i18n/format'
import { SF6_ROSTER, type Fighter } from '@/lib/shoryudle/daily'
import type { MovePuzzle } from '@/lib/shoryudle/puzzles'
import { cn } from '@/lib/utils'
import { Answer, Skeleton } from './classic-game'
import { FighterPicker } from './fighter-picker'
import { PracticeBanner, Result, useTries } from './result'
import { useGame } from './use-game'

const byId = new Map(SF6_ROSTER.map((f) => [f.id, f]))
// Misses needed to unlock each clue.
const CLUES = { input: 2, colors: 4, name: 6 } as const

export function MoveGame() {
  const t = useT().shoryudle
  const tries = useTries()
  const game = useGame('move')
  const [puzzle, setPuzzle] = useState<{ seed: number; data: MovePuzzle } | null>(null)

  useEffect(() => {
    if (game.seed === null) return
    const seed = game.seed
    let alive = true
    fetch(`/api/shoryudle?mode=move&seed=${seed}`)
      .then((r) => r.json())
      .then((data: MovePuzzle) => { if (alive) setPuzzle({ seed, data }) })
      .catch(() => {})
    return () => { alive = false }
  }, [game.seed])

  if (game.seed === null || puzzle?.seed !== game.seed) return <Skeleton />
  const p = puzzle.data
  const target = byId.get(p.answer)
  if (!target) return <Skeleton />

  const { guesses, done, won } = game.state
  const misses = guesses.filter((g) => g !== target.id).length
  const show = (clue: keyof typeof CLUES) => done || misses >= CLUES[clue]

  function guess(id: string) {
    const ok = id === target!.id
    game.update({ guesses: [...guesses, id], done: ok, won: ok })
  }

  const share = [
    `Shoryudle #${(game.day ?? 0) + 1} · ${t.modes.move.name}`,
    won ? tries(guesses.length) : `${t.ko} (${tries(guesses.length)})`,
    guesses.map((g) => (g === target.id ? '🟩' : '🟥')).join(''),
    'https://shoryu.site/shoryudle/move',
  ].join('\n')

  return (
    <div className="space-y-5">
      {game.practice && <PracticeBanner onBack={game.backToDaily} />}

      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_14rem] gap-3">
        <div className="relative aspect-[4/3] overflow-hidden border-2 border-zinc-800 bg-[radial-gradient(ellipse_at_center,#27272a_0%,#09090b_75%)]">
          <Image
            src={p.img}
            alt={done ? p.name : t.modes.move.alt}
            fill
            sizes="(max-width: 640px) 100vw, 560px"
            draggable={false}
            className="object-contain p-4 select-none transition-[filter] duration-700"
            // Silhouette: every opaque pixel turned near-white, until the colors clue unlocks.
            style={{ filter: show('colors') ? 'none' : 'brightness(0) invert(0.9)' }}
          />
        </div>
        <ul className="grid grid-cols-3 sm:grid-cols-1 gap-2 content-start">
          <Clue label={t.clues.input} value={p.input} unlocked={show('input')} at={CLUES.input} misses={misses} />
          <Clue label={t.clues.colors} value={t.clues.revealed} unlocked={show('colors')} at={CLUES.colors} misses={misses} />
          <Clue label={t.clues.name} value={p.name} unlocked={show('name')} at={CLUES.name} misses={misses} />
        </ul>
      </div>

      {done ? (
        <Result
          mode="move" won={won} practice={game.practice} share={share}
          headline={won ? fill(t.foundIn, { tries: tries(guesses.length) }) : fill(t.answerWas, { name: target.name })}
          onPractice={game.startPractice} onBack={game.backToDaily}
          answer={<Answer name={target.name} img={target.img} />}
        />
      ) : (
        <div className="space-y-3">
          <FighterPicker fighters={SF6_ROSTER} exclude={guesses} onPick={guess} placeholder={t.placeholder} />
          <div className="flex items-center justify-between text-sm text-zinc-400">
            <span>{t.sf6Only}</span>
            {guesses.length >= 3 && (
              <button type="button" onClick={() => game.update({ ...game.state, done: true, won: false })} className="hover:text-amber-400 transition-colors cursor-pointer">
                {t.giveUp}
              </button>
            )}
          </div>
        </div>
      )}

      <MissList ids={guesses.filter((g) => g !== target.id)} byId={byId} />
    </div>
  )
}

function Clue({ label, value, unlocked, at, misses }: { label: string; value: string; unlocked: boolean; at: number; misses: number }) {
  const t = useT().shoryudle
  const left = at - misses
  return (
    <li className={cn('border px-3 py-2 min-h-16 flex flex-col justify-center', unlocked ? 'border-amber-400/60 bg-zinc-900' : 'border-zinc-800 bg-zinc-900/50')}>
      <span className="text-[11px] uppercase tracking-wider text-zinc-500">{label}</span>
      {unlocked ? (
        <span className="text-sm font-semibold text-zinc-100 break-words">{value}</span>
      ) : (
        <span className="flex items-center gap-1.5 text-xs text-zinc-500">
          <Lock size={12} /> {fill(t.clues.in, { n: left })}
        </span>
      )}
    </li>
  )
}

/** Wrong guesses so far, as small crossed-out portraits. */
export function MissList({ ids, byId }: { ids: string[]; byId: Map<string, Fighter> }) {
  if (ids.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {ids.map((id) => {
        const f = byId.get(id)
        if (!f) return null
        return (
          <li key={id} className="relative h-14 w-14 overflow-hidden border border-zinc-800 bg-zinc-900" title={f.name}>
            <Image src={f.img} alt={f.name} fill sizes="56px" className="object-cover object-top opacity-50 grayscale" unoptimized />
            <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-red-500" aria-hidden>×</span>
          </li>
        )
      })}
    </ul>
  )
}
