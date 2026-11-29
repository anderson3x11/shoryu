'use client'

import { useEffect, useState } from 'react'
import { Scoreboard } from '@/components/overlay/scoreboard'
import type { OverlayState } from '@/lib/overlay'

const POLL_MS = 1500

// Re-reads the overlay state every 1.5s so score and name edits show up without touching OBS.
// A failed poll keeps the last good state on screen.
export function LiveOverlay({ id, initial }: { id: string; initial: OverlayState }) {
  const [state, setState] = useState(initial)
  useEffect(() => {
    const t = setInterval(() => {
      fetch(`/api/overlay/${id}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { state: OverlayState } | null) => { if (d) setState(d.state) })
        .catch(() => {})
    }, POLL_MS)
    return () => clearInterval(t)
  }, [id])
  return <Scoreboard state={state} />
}
