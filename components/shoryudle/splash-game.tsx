'use client'

import { useT } from '@/lib/i18n/context'
import { fill } from '@/lib/i18n/format'
import { mod, random, shuffle, SF6_ROSTER } from '@/lib/shoryudle/daily'
import FOCUS from '@/lib/data/art-focus.json'
import { Answer, Skeleton } from './classic-game'
import { FighterPicker } from './fighter-picker'
import { PracticeBanner, Result, useTries } from './result'
import { useGame } from './use-game'
import { MissList } from './move-game'

// Zoom by number of misses: a tight close-up first, the whole art after 6 misses.
const ZOOM = [7, 5, 3.6, 2.6, 1.9, 1.4, 1]
const ORDER = shuffle(SF6_ROSTER, 0x51a5)
const byId = new Map(SF6_ROSTER.map((f) => [f.id, f]))
type Focus = { w: number; h: number; box: number[]; cx: number }

/** The close-up's center: a seeded point on the character's body (from scripts/art-focus.ts). */
function focalPoint(id: string, seed: number) {
  const f = (FOCUS as Record<string, Focus>)[id]
  if (!f) return { x: 0.5, y: 0.4, ratio: 1 }
  const [x0, y0, x1, y1] = f.box
  const rand = random(seed * 977 + 3)
  // Middle part of the body box, so the close-up shows the fighter, not empty space or an effect.
  return {
    x: f.cx + (rand() - 0.5) * (x1 - x0) * 0.3,
    y: y0 + (y1 - y0) * (0.2 + rand() * 0.45),
    ratio: f.w / f.h,
  }
}

export function SplashGame() {
  const t = useT().shoryudle
  const tries = useTries()
  const game = useGame('splash')
  if (game.seed === null) return <Skeleton />

  const target = ORDER[mod(game.seed, ORDER.length)]
  const { guesses, done, won } = game.state
  const misses = guesses.filter((g) => g !== target.id).length
  const zoom = done ? 1 : ZOOM[Math.min(misses, ZOOM.length - 1)]
  const focus = focalPoint(target.id, game.seed)

  function guess(id: string) {
    const ok = id === target.id
    game.update({ guesses: [...guesses, id], done: ok, won: ok })
  }

  const share = [
    `Shoryudle #${(game.day ?? 0) + 1} · ${t.modes.splash.name}`,
    won ? tries(guesses.length) : `${t.ko} (${tries(guesses.length)})`,
    guesses.map((g) => (g === target.id ? '🟩' : '🟥')).join(''),
    'https://shoryu.site/shoryudle/splash',
  ].join('\n')

  return (
    <div className="space-y-5">
      {game.practice && <PracticeBanner onBack={game.backToDaily} />}

      {/* Width capped so the art stays at most 26rem tall and the guess box stays in view. */}
      <div className="mx-auto w-full max-w-md" style={{ maxWidth: `min(28rem, ${(focus.ratio * 26).toFixed(2)}rem)` }}>
        <div className="relative w-full overflow-hidden border-2 border-zinc-800 bg-zinc-900" style={{ aspectRatio: focus.ratio }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/characters/full/${target.id}.png`}
            alt={done ? target.name : t.modes.splash.alt}
            draggable={false}
            className="absolute inset-0 h-full w-full select-none transition-transform duration-700 ease-out"
            style={{ transform: `scale(${zoom})`, transformOrigin: `${focus.x * 100}% ${focus.y * 100}%` }}
          />
          {!done && (
            <span className="absolute left-2 top-2 bg-zinc-950/85 px-2 py-1 text-xs font-semibold tabular-nums text-amber-400">
              ×{zoom.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      {done ? (
        <Result
          mode="splash" won={won} practice={game.practice} share={share}
          headline={won ? fill(t.foundIn, { tries: tries(guesses.length) }) : fill(t.answerWas, { name: target.name })}
          onPractice={game.startPractice} onBack={game.backToDaily}
          answer={<Answer name={target.name} img={target.img} />}
        />
      ) : (
        <div className="space-y-3">
          <FighterPicker fighters={SF6_ROSTER} exclude={guesses} onPick={guess} placeholder={t.placeholder} />
          <div className="flex items-center justify-between text-sm text-zinc-400">
            <span>{misses < ZOOM.length - 1 ? t.zoomOut : t.sf6Only}</span>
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
