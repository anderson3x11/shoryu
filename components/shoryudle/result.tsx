'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Check, Dices, Share2, Undo2 } from 'lucide-react'
import { useT } from '@/lib/i18n/context'
import { fill } from '@/lib/i18n/format'
import { secondsUntilNext, type Mode } from '@/lib/shoryudle/daily'
import { loadStats } from '@/lib/shoryudle/progress'
import { cn } from '@/lib/utils'

export const BUTTON = 'inline-flex items-center justify-center gap-2 h-11 px-4 rounded-none border text-sm font-semibold uppercase tracking-wide transition-colors cursor-pointer'

/** End-of-game panel: verdict, the answer, share, stats, countdown and practice controls. */
export function Result({ mode, won, headline, answer, share, practice, onPractice, onBack, children }: {
  mode: Mode
  won: boolean
  headline: string          // e.g. "Found in 3 tries"
  answer?: ReactNode        // the revealed answer (portrait + name)
  share: string             // text copied by the share button
  practice: boolean
  onPractice: () => void
  onBack: () => void
  children?: ReactNode
}) {
  const t = useT().shoryudle
  const [copied, setCopied] = useState(false)

  async function copy() {
    try { await navigator.clipboard.writeText(share) } catch { return }
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <section className="relative border border-zinc-800 bg-zinc-900/80 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className={cn('h-1', won ? 'bg-amber-400' : 'bg-zinc-600')} />
      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          {answer}
          <div className="space-y-1 min-w-0">
            <p className={cn('font-bebas text-5xl sm:text-6xl leading-none tracking-wider', won ? 'text-amber-400' : 'text-zinc-300')}>
              {won ? t.win : t.ko}
            </p>
            <p className="text-zinc-200 text-base">{headline}</p>
          </div>
        </div>

        {children}

        <div className="flex flex-col sm:flex-row gap-2">
          {!practice && (
            <button type="button" onClick={copy} className={cn(BUTTON, 'flex-1 border-amber-400 bg-amber-400 text-zinc-950 hover:bg-amber-300')}>
              {copied ? <Check size={16} /> : <Share2 size={16} />} {copied ? t.copied : t.share}
            </button>
          )}
          <button type="button" onClick={onPractice} className={cn(BUTTON, 'flex-1 border-zinc-700 text-zinc-200 hover:border-amber-400 hover:text-amber-400')}>
            <Dices size={16} /> {practice ? t.practiceAgain : t.practice}
          </button>
          {practice && (
            <button type="button" onClick={onBack} className={cn(BUTTON, 'border-zinc-700 text-zinc-200 hover:border-amber-400 hover:text-amber-400')}>
              <Undo2 size={16} /> {t.backToDaily}
            </button>
          )}
        </div>

        {!practice && <StatsBlock mode={mode} />}
        {!practice && <Countdown />}
      </div>
    </section>
  )
}

function StatsBlock({ mode }: { mode: Mode }) {
  const t = useT().shoryudle
  const [s] = useState(() => loadStats(mode))
  const max = Math.max(1, ...s.dist)
  const frames = mode === 'frames'
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-5 border-t border-zinc-800 pt-5">
      <dl className="grid grid-cols-4 gap-3 sm:gap-5 text-center">
        {([
          [s.played, t.stats.played],
          [s.played ? Math.round((s.wins / s.played) * 100) : 0, t.stats.winRate],
          [s.streak, t.stats.streak],
          [s.best, t.stats.best],
        ] as const).map(([v, label]) => (
          <div key={label}>
            <dd className="font-bebas text-3xl text-zinc-100 leading-none tabular-nums">{v}</dd>
            <dt className="mt-1 text-[11px] uppercase tracking-wider text-zinc-500">{label}</dt>
          </div>
        ))}
      </dl>
      <div className="space-y-1" aria-label={frames ? t.stats.scores : t.stats.dist}>
        <p className="text-[11px] uppercase tracking-wider text-zinc-500">{frames ? t.stats.scores : t.stats.dist}</p>
        {s.dist.map((n, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <span className="w-6 text-right text-zinc-400 tabular-nums">{frames ? i : i === s.dist.length - 1 ? `${i + 1}+` : i + 1}</span>
            <span className="h-4 bg-zinc-700 min-w-[1.25rem] px-1 text-right text-zinc-100 tabular-nums leading-4" style={{ width: `${(n / max) * 100}%` }}>{n}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Ticks down to the 00:00 UTC rollover, client-only. */
export function Countdown() {
  const t = useT().shoryudle
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLeft(secondsUntilNext())
    const id = setInterval(() => setLeft(secondsUntilNext()), 1000)
    return () => clearInterval(id)
  }, [])
  if (left === null) return null
  const pad = (n: number) => String(n).padStart(2, '0')
  const time = `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`
  return <p className="text-sm text-zinc-400 tabular-nums">{fill(t.nextIn, { time })}</p>
}

/** Banner shown above a practice game. */
export function PracticeBanner({ onBack }: { onBack: () => void }) {
  const t = useT().shoryudle
  return (
    <div className="flex items-center justify-between gap-3 border border-dashed border-zinc-700 px-4 py-2 text-sm text-zinc-300">
      <span className="flex items-center gap-2"><Dices size={16} className="text-amber-400" /> {t.practiceBadge}</span>
      <button type="button" onClick={onBack} className="text-zinc-400 hover:text-amber-400 transition-colors cursor-pointer">{t.backToDaily}</button>
    </div>
  )
}

/** "3 tries" in the current language. */
export function useTries() {
  const t = useT().shoryudle
  return (n: number) => `${n} ${n === 1 ? t.tryOne : t.tryMany}`
}
