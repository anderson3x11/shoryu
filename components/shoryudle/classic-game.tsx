'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { useT } from '@/lib/i18n/context'
import { fill } from '@/lib/i18n/format'
import { CLASSIC_CHARACTERS, classicCharacter, compareCharacters, type ClassicCharacter, type CompareStatus } from '@/lib/shoryudle/classic'
import { mod } from '@/lib/shoryudle/daily'
import { cn } from '@/lib/utils'
import { FighterPicker } from './fighter-picker'
import { PracticeBanner, Result, useTries } from './result'
import { useGame } from './use-game'

const COLS = ['gender', 'country', 'debut', 'playableDebut', 'archetype', 'inputType'] as const
const portrait = (id: string) => `/characters/${id}.png`
const FIGHTERS = CLASSIC_CHARACTERS.map((c) => ({ id: c.id, name: c.name, img: portrait(c.id) }))
  .sort((a, b) => a.name.localeCompare(b.name))
const byId = new Map(CLASSIC_CHARACTERS.map((c) => [c.id, c]))

const TILE: Record<CompareStatus, string> = {
  correct: 'bg-emerald-600 border-emerald-500 text-white',
  partial: 'bg-amber-500 border-amber-400 text-zinc-950',
  wrong: 'bg-zinc-800 border-zinc-700 text-zinc-300',
}
const EMOJI: Record<CompareStatus, string> = { correct: '🟩', partial: '🟨', wrong: '⬛' }

export function ClassicGame() {
  const t = useT().shoryudle
  const tries = useTries()
  const game = useGame('classic')
  // The newest row animates; rows loaded from storage don't.
  const [fresh, setFresh] = useState<string | null>(null)
  if (game.seed === null) return <Skeleton />

  const target = game.practice ? CLASSIC_CHARACTERS[mod(game.seed, CLASSIC_CHARACTERS.length)] : classicCharacter(game.seed)
  const guesses = game.state.guesses.map((id) => byId.get(id)).filter(Boolean) as ClassicCharacter[]
  const { done, won } = game.state

  function guess(id: string) {
    const ids = [...game.state.guesses, id]
    setFresh(id)
    game.update({ guesses: ids, done: id === target.id, won: id === target.id })
  }

  const share = [
    `Shoryudle #${(game.day ?? 0) + 1} · ${t.modes.classic.name}`,
    won ? tries(guesses.length) : `${t.ko} (${tries(guesses.length)})`,
    ...guesses.slice(0, 8).map((g) => { const r = compareCharacters(g, target); return COLS.map((c) => EMOJI[r[c].status]).join('') }),
    'https://shoryu.site/shoryudle',
  ].join('\n')

  return (
    <div className="space-y-5">
      {game.practice && <PracticeBanner onBack={game.backToDaily} />}

      {done ? (
        <Result
          mode="classic" won={won} practice={game.practice} share={share}
          headline={won ? fill(t.foundIn, { tries: tries(guesses.length) }) : fill(t.answerWas, { name: target.name })}
          onPractice={() => { setFresh(null); game.startPractice() }} onBack={game.backToDaily}
          answer={<Answer name={target.name} img={portrait(target.id)} />}
        />
      ) : (
        <div className="space-y-3">
          <FighterPicker fighters={FIGHTERS} exclude={game.state.guesses} onPick={guess} placeholder={t.placeholder} />
          <div className="flex items-center justify-between text-sm text-zinc-400">
            <span>{guesses.length > 0 ? tries(guesses.length) : t.allSeries}</span>
            {guesses.length >= 3 && (
              <button type="button" onClick={() => game.update({ ...game.state, done: true, won: false })} className="hover:text-amber-400 transition-colors cursor-pointer">
                {t.giveUp}
              </button>
            )}
          </div>
        </div>
      )}

      {guesses.length > 0 ? (
        <div className="space-y-2">
          <div className="hidden sm:grid grid-cols-[10rem_repeat(6,minmax(0,1fr))] gap-1.5 px-0.5 text-[11px] uppercase tracking-wider text-zinc-500">
            <span>{t.character}</span>
            {COLS.map((c) => <span key={c} className="text-center">{t.col[c]}</span>)}
          </div>
          {[...guesses].reverse().map((g) => (
            <GuessRow key={g.id} guess={g} target={target} animate={g.id === fresh} />
          ))}
        </div>
      ) : (
        !done && <Legend />
      )}
    </div>
  )
}

function GuessRow({ guess, target, animate }: { guess: ClassicCharacter; target: ClassicCharacter; animate: boolean }) {
  const t = useT().shoryudle
  const r = compareCharacters(guess, target)
  return (
    <div className="grid grid-cols-3 sm:grid-cols-[10rem_repeat(6,minmax(0,1fr))] gap-1.5">
      <div className={cn('col-span-3 sm:col-span-1 flex items-center gap-3 border bg-zinc-900 pr-2', guess.id === target.id ? 'border-emerald-500' : 'border-zinc-800')}>
        <span className="relative h-12 w-12 sm:h-16 sm:w-14 shrink-0 overflow-hidden bg-zinc-800">
          <Image src={portrait(guess.id)} alt="" fill sizes="56px" className="object-cover object-top" unoptimized />
        </span>
        <span className="font-semibold text-zinc-100 truncate">{guess.name}</span>
      </div>
      {COLS.map((c, i) => {
        const raw = guess[c]
        const value = Array.isArray(raw) ? raw.join(' / ') : raw
        const arrow = r[c].arrow
        return (
          <div
            key={c}
            className={cn('flex min-h-14 sm:min-h-16 flex-col items-center justify-center border px-1.5 py-1 text-center', TILE[r[c].status], animate && 'shoryudle-flip')}
            style={animate ? { animationDelay: `${i * 140}ms` } : undefined}
          >
            <span className="sm:hidden text-[9px] uppercase tracking-wider opacity-75">{t.col[c]}</span>
            <span className="flex items-center gap-1 text-sm font-semibold leading-tight">
              {value}
              {arrow === 'up' && <ArrowUp size={14} aria-label={t.later} />}
              {arrow === 'down' && <ArrowDown size={14} aria-label={t.earlier} />}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function Legend() {
  const t = useT().shoryudle
  return (
    <div className="border border-zinc-800 bg-zinc-900/60 p-4 space-y-3 text-sm text-zinc-300">
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <span className="flex items-center gap-2"><span className={cn('h-4 w-4 border', TILE.correct)} /> {t.correct}</span>
        <span className="flex items-center gap-2"><span className={cn('h-4 w-4 border', TILE.partial)} /> {t.partial}</span>
        <span className="flex items-center gap-2"><span className={cn('h-4 w-4 border', TILE.wrong)} /> {t.wrong}</span>
      </div>
      <p className="text-zinc-400">{t.countryHint} · {t.seriesHint}</p>
    </div>
  )
}

export function Answer({ name, img }: { name: string; img: string }) {
  return (
    <div className="flex items-center gap-4 sm:block">
      <span className="relative block h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden border border-zinc-700 bg-zinc-800">
        <Image src={img} alt={name} fill sizes="112px" className="object-cover object-top" unoptimized />
      </span>
      <span className="block font-bebas text-3xl sm:text-2xl sm:mt-2 sm:text-center tracking-wider text-zinc-100">{name}</span>
    </div>
  )
}

export function Skeleton() {
  return <div className="h-56 animate-pulse border border-zinc-800 bg-zinc-900/60" />
}
