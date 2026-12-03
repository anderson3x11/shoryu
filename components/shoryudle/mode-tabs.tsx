'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Check, Crosshair, Gauge, ImageIcon, Swords } from 'lucide-react'
import { useT, useHref } from '@/lib/i18n/context'
import { fill } from '@/lib/i18n/format'
import { dayIndex, type Mode } from '@/lib/shoryudle/daily'
import { doneToday } from '@/lib/shoryudle/progress'
import { cn } from '@/lib/utils'
import { PROGRESS_EVENT } from './use-game'

const TABS: { mode: Mode; path: string; Icon: typeof Swords }[] = [
  { mode: 'classic', path: '/shoryudle', Icon: Crosshair },
  { mode: 'splash', path: '/shoryudle/splash', Icon: ImageIcon },
  { mode: 'move', path: '/shoryudle/move', Icon: Swords },
  { mode: 'frames', path: '/shoryudle/frames', Icon: Gauge },
]
const BEVEL = 'polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))'

/** Shoryudle header: title, today's puzzle number, the four modes (ticked once done) and the active mode's intro. */
export function ModeTabs() {
  const t = useT().shoryudle
  const href = useHref()
  const pathname = usePathname()
  const active = TABS.find((tab) => tab.mode !== 'classic' && pathname.endsWith(tab.path))?.mode ?? 'classic'
  const [day, setDay] = useState<number | null>(null)
  const [done, setDone] = useState<Set<Mode>>(new Set())

  useEffect(() => {
    const d = dayIndex()
    const refresh = () => setDone(doneToday(d))
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDay(d)
    refresh()
    window.addEventListener(PROGRESS_EVENT, refresh)
    return () => window.removeEventListener(PROGRESS_EVENT, refresh)
  }, [])

  return (
    <header className="space-y-5 pt-2">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="flex items-center gap-3">
          <span className="block w-2.5 h-12 sm:h-16 -skew-x-12 bg-amber-400 shrink-0" />
          <div>
            <h1 className="font-bebas text-5xl sm:text-7xl tracking-widest text-zinc-100 leading-none">{t.title}</h1>
            <p className="text-sm sm:text-base text-zinc-400">{t.tagline}</p>
          </div>
        </div>
        {day !== null && (
          <span className="border border-amber-400/60 px-3 py-1 font-bebas text-xl tracking-wider text-amber-400 tabular-nums">
            {fill(t.puzzle, { n: day + 1 })}
          </span>
        )}
      </div>

      <nav className="grid grid-cols-2 sm:grid-cols-4 gap-2" aria-label={t.title}>
        {TABS.map(({ mode, path, Icon }) => {
          const on = mode === active
          return (
            <Link
              key={mode}
              href={href(path)}
              aria-current={on ? 'page' : undefined}
              className={cn('group relative block p-[2px] transition-colors', on ? 'bg-amber-400' : 'bg-zinc-800 hover:bg-zinc-600')}
              style={{ clipPath: BEVEL }}
            >
              <span className={cn('flex h-full items-center gap-3 px-3 py-3 sm:flex-col sm:items-start sm:gap-2 sm:p-4', on ? 'bg-zinc-900' : 'bg-zinc-950')} style={{ clipPath: BEVEL }}>
                <Icon className={cn('w-5 h-5 shrink-0', on ? 'text-amber-400' : 'text-zinc-500 group-hover:text-zinc-300')} aria-hidden />
                <span className="min-w-0">
                  <span className={cn('block font-bebas text-lg sm:text-2xl tracking-wider leading-none', on ? 'text-zinc-100' : 'text-zinc-300')}>{t.modes[mode].name}</span>
                  <span className="hidden sm:block mt-1 text-xs text-zinc-500">{t.modes[mode].desc}</span>
                </span>
              </span>
              {done.has(mode) && (
                <span className="absolute right-2 bottom-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-zinc-950" title={t.done}>
                  <Check size={13} strokeWidth={3} aria-label={t.done} />
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <p className="text-zinc-300">{t.modes[active].intro}</p>
    </header>
  )
}
