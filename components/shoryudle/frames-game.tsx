'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { ArrowRight, Check, X } from 'lucide-react'
import { useT } from '@/lib/i18n/context'
import { fill } from '@/lib/i18n/format'
import { SF6_ROSTER } from '@/lib/shoryudle/daily'
import type { FrameQuestion } from '@/lib/shoryudle/puzzles'
import { cn } from '@/lib/utils'
import { Skeleton } from './classic-game'
import { BUTTON, PracticeBanner, Result } from './result'
import { useGame } from './use-game'

const byId = new Map(SF6_ROSTER.map((f) => [f.id, f]))
// A day counts as a win from 3 right answers out of 5.
const PASS = 3

export function FramesGame() {
  const t = useT().shoryudle
  const game = useGame('frames')
  const [quiz, setQuiz] = useState<{ seed: number; data: FrameQuestion[] } | null>(null)
  // The question just answered stays on screen, with the right answer, until "Next".
  const [review, setReview] = useState<number | null>(null)
  const [lastPick, setLastPick] = useState<number | null>(null)

  useEffect(() => {
    if (game.seed === null) return
    const seed = game.seed
    let alive = true
    fetch(`/api/shoryudle?mode=frames&seed=${seed}`)
      .then((r) => r.json())
      .then((data: FrameQuestion[]) => { if (alive) setQuiz({ seed, data }) })
      .catch(() => {})
    return () => { alive = false }
  }, [game.seed])

  if (game.seed === null || quiz?.seed !== game.seed) return <Skeleton />
  const questions = quiz.data
  const picks = game.state.guesses.map(Number)
  const score = picks.filter((p, i) => p === questions[i]?.answer).length
  const showing = review ?? picks.length
  const q = questions[showing]

  function pick(i: number) {
    if (review !== null) return
    setLastPick(i)
    setReview(picks.length)
    // Saved right away, except the last answer: committing it ends the game, and its feedback
    // should show before the result panel (see advance).
    if (picks.length + 1 < questions.length) game.update({ guesses: [...picks, i].map(String), done: false, won: false })
  }

  function advance() {
    if (review === questions.length - 1 && lastPick !== null) {
      const all = [...picks, lastPick]
      const final = all.filter((p, i) => p === questions[i].answer).length
      game.update({ guesses: all.map(String), done: true, won: final >= PASS }, final)
    }
    setReview(null)
  }

  if (game.state.done && review === null) {
    const share = [
      `Shoryudle #${(game.day ?? 0) + 1} · ${t.modes.frames.name}`,
      `${score}/${questions.length}`,
      picks.map((p, i) => (p === questions[i]?.answer ? '🟩' : '🟥')).join(''),
      'https://shoryu.site/shoryudle/frames',
    ].join('\n')
    return (
      <div className="space-y-5">
        {game.practice && <PracticeBanner onBack={game.backToDaily} />}
        <Result
          mode="frames" won={game.state.won} practice={game.practice} share={share}
          headline={fill(t.frames.score, { n: score, total: questions.length })}
          onPractice={() => { setReview(null); game.startPractice() }} onBack={() => { setReview(null); game.backToDaily() }}
          answer={<ScoreBadge score={score} total={questions.length} />}
        >
          <ol className="space-y-1.5">
            {questions.map((qq, i) => {
              const ok = picks[i] === qq.answer
              return (
                <li key={i} className="flex items-center gap-3 text-sm">
                  {ok ? <Check size={16} className="text-emerald-500 shrink-0" /> : <X size={16} className="text-red-500 shrink-0" />}
                  <span className="text-zinc-400 w-24 shrink-0 truncate">{byId.get(qq.character)?.name}</span>
                  <span className="text-zinc-100 truncate">{qq.choices[qq.answer].name}</span>
                  <span className="text-zinc-500 shrink-0">{qq.choices[qq.answer].input}</span>
                </li>
              )
            })}
          </ol>
        </Result>
      </div>
    )
  }

  if (!q) return <Skeleton />
  const fighter = byId.get(q.character)
  const chosen = review !== null ? (picks[review] ?? lastPick ?? undefined) : undefined

  return (
    <div className="space-y-5">
      {game.practice && <PracticeBanner onBack={game.backToDaily} />}

      <section className="border border-zinc-800 bg-zinc-900/60">
        <header className="flex items-center gap-4 border-b border-zinc-800 p-4">
          {fighter && (
            <span className="relative h-16 w-16 shrink-0 overflow-hidden bg-zinc-800">
              <Image src={fighter.img} alt="" fill sizes="64px" className="object-cover object-top" unoptimized />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-wider text-zinc-500">{fill(t.frames.question, { n: showing + 1, total: questions.length })}</p>
            <h2 className="font-bebas text-2xl sm:text-3xl tracking-wider text-zinc-100 leading-tight">{fill(t.frames.which, { name: fighter?.name ?? '' })}</h2>
          </div>
          <Progress picks={picks} questions={questions} current={showing} />
        </header>

        <dl className="grid grid-cols-5 gap-px bg-zinc-800">
          {([
            [t.frames.startup, q.startup], [t.frames.active, q.active], [t.frames.recovery, q.recovery],
            [t.frames.onBlock, q.onBlock], [t.frames.onHit, q.onHit],
          ] as const).map(([label, v]) => (
            <div key={label} className="bg-zinc-950 px-1 py-3 sm:px-3 text-center">
              <dt className="text-[10px] sm:text-[11px] uppercase sm:tracking-wider text-zinc-500">{label}</dt>
              <dd className="mt-1 font-bebas text-xl sm:text-3xl text-zinc-100 leading-none break-words">{v || '-'}</dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4">
          {q.choices.map((c, i) => {
            const revealed = chosen !== undefined
            const right = i === q.answer
            return (
              <button
                key={i}
                type="button"
                disabled={revealed}
                onClick={() => pick(i)}
                className={cn(
                  'flex items-center justify-between gap-3 border px-4 py-3 text-left transition-colors',
                  !revealed && 'border-zinc-700 bg-zinc-900 hover:border-amber-400 cursor-pointer',
                  revealed && right && 'border-emerald-500 bg-emerald-600/20',
                  revealed && !right && i === chosen && 'border-red-500 bg-red-600/15',
                  revealed && !right && i !== chosen && 'border-zinc-800 bg-zinc-900 opacity-50',
                )}
              >
                <span className="min-w-0">
                  <span className="block font-semibold text-zinc-100">{c.name}</span>
                  <span className="block text-sm text-zinc-300">{c.input}</span>
                </span>
                {revealed && right && <Check size={18} className="text-emerald-500 shrink-0" />}
                {revealed && !right && i === chosen && <X size={18} className="text-red-500 shrink-0" />}
              </button>
            )
          })}
        </div>

        {chosen !== undefined && (
          <div className="flex items-center justify-between gap-3 border-t border-zinc-800 p-4">
            <p className={cn('font-semibold', chosen === q.answer ? 'text-emerald-500' : 'text-red-400')}>
              {chosen === q.answer ? t.frames.right : fill(t.frames.itWas, { move: q.choices[q.answer].name })}
            </p>
            <button type="button" onClick={advance} className={cn(BUTTON, 'border-amber-400 bg-amber-400 text-zinc-950 hover:bg-amber-300')}>
              {showing === questions.length - 1 ? t.frames.results : t.frames.next} <ArrowRight size={16} />
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

function Progress({ picks, questions, current }: { picks: number[]; questions: FrameQuestion[]; current: number }) {
  return (
    <ol className="hidden sm:flex gap-1" aria-hidden>
      {questions.map((q, i) => (
        <li key={i} className={cn('h-2 w-6', i < picks.length ? (picks[i] === q.answer ? 'bg-emerald-500' : 'bg-red-500') : i === current ? 'bg-amber-400' : 'bg-zinc-700')} />
      ))}
    </ol>
  )
}

function ScoreBadge({ score, total }: { score: number; total: number }) {
  return (
    <span className="flex h-24 w-24 sm:h-28 sm:w-28 shrink-0 items-center justify-center border border-zinc-700 bg-zinc-800 font-bebas text-5xl text-zinc-100 tabular-nums">
      {score}/{total}
    </span>
  )
}
