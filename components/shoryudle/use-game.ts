'use client'

import { useCallback, useEffect, useState } from 'react'
import { dayIndex, type Mode } from '@/lib/shoryudle/daily'
import { EMPTY_DAY, loadDay, recordResult, saveDay, type DayState } from '@/lib/shoryudle/progress'

export const PROGRESS_EVENT = 'shoryudle:progress'

/**
 * Shared state of a Shoryudle game: today's puzzle (saved, counted in the stats) or a practice
 * one (random seed, never saved). `seed` is null until mounted: the day depends on the
 * browser's clock, so nothing renders on the server that could disagree with it.
 */
export function useGame(mode: Mode) {
  const [day, setDay] = useState<number | null>(null)
  const [practice, setPractice] = useState<number | null>(null)
  const [state, setState] = useState<DayState>(EMPTY_DAY)

  useEffect(() => {
    const d = dayIndex()
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDay(d)
    setState(loadDay(mode, d))
  }, [mode])

  const update = useCallback((next: DayState, bucket?: number) => {
    setState(next)
    if (practice !== null || day === null) return
    saveDay(mode, day, next)
    if (next.done) recordResult(mode, day, next.won, bucket ?? next.guesses.length - 1)
    window.dispatchEvent(new Event(PROGRESS_EVENT))
  }, [mode, day, practice])

  const startPractice = useCallback(() => {
    setPractice(Math.floor(Math.random() * 1_000_000) + 100_000)
    setState(EMPTY_DAY)
  }, [])

  const backToDaily = useCallback(() => {
    setPractice(null)
    if (day !== null) setState(loadDay(mode, day))
  }, [mode, day])

  return {
    day,
    seed: practice ?? day,
    practice: practice !== null,
    state,
    update,
    startPractice,
    backToDaily,
  }
}
