'use client'

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import type { OverlayPlayer, OverlayState } from '@/lib/overlay'
import { flagImageUrl } from '@/lib/constants/flags'

// Geometry on the 1920x1080 game frame, measured on 1080p SF6 captures. The HUD keeps the
// character portraits in the top corners (x 0-200, y 0-95), the health bars from y ~62
// (x ~190-870, mirrored) and the timer at the center (x ~912-1007, y ~45-125). So the plates live
// in the strip above the bars, between a portrait and the center, and the round tab sits above
// the timer, the same layout the Capcom Pro Tour overlay uses. Player 2 mirrors player 1 on x=960.
const G = {
  top: 8,
  height: 48,
  plate: [250, 620] as const,   // name plate, x from-to (player 1)
  flag: [626, 676] as const,    // country box
  score: [682, 740] as const,   // score box
  tab: { top: 4, height: 26, width: 400 },
}
const mirror = ([a, b]: readonly [number, number]) => [1920 - b, 1920 - a] as const

// Bevel on the outer end of a plate, like the site's tiles; mirrored for player 2.
const BEVEL_L = 'polygon(16px 0, 100% 0, 100% 100%, 0 100%, 0 16px)'
const BEVEL_R = 'polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%)'

// border-box everywhere: the OBS page has no CSS reset, and with the browser's content-box default
// a plate's padding was added to its width (36px of overflow onto the flag box and the HUD icon).
const box = (x: readonly [number, number]) => ({
  boxSizing: 'border-box' as const,
  position: 'absolute' as const,
  top: G.top,
  left: x[0],
  width: x[1] - x[0],
  height: G.height,
  display: 'flex',
  alignItems: 'center',
})

// Text that shrinks to fit its slot instead of being cut: names are shown whole, and a long tag
// or round just gets smaller (organizers shorten it if it gets too small). Children size in em,
// relative to `size`, so a whole group (bracket, name, tag) shrinks together.
function Fit({ size, style, children }: { size: number; style?: CSSProperties; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const fit = () => {
      const o = outer.current, i = inner.current
      if (!o || !i) return
      i.style.fontSize = `${size}px`
      i.style.fontSize = `${size * Math.min(1, o.clientWidth / i.scrollWidth)}px`
    }
    fit()
    // The web font can arrive after the first layout (OBS loads the page cold): measure again.
    document.fonts?.ready.then(fit)
  })
  return (
    <div ref={outer} style={{ flex: 1, minWidth: 0, display: 'flex', justifyContent: style?.flexDirection === 'row-reverse' ? 'flex-end' : 'flex-start', overflow: 'hidden' }}>
      <div ref={inner} style={{ display: 'flex', alignItems: 'center', whiteSpace: 'pre', flexShrink: 0, ...style }}>{children}</div>
    </div>
  )
}

function Side({ p, left, s }: { p: OverlayPlayer; left: boolean; s: OverlayState }) {
  const pick = (x: readonly [number, number]) => (left ? x : mirror(x))
  const country = s.showFlags && p.country
  // Without a country the plate takes the flag box's room, so the name stays next to the score.
  const plate = country ? G.plate : ([G.plate[0], G.flag[1]] as const)
  return (
    <>
      <div
        style={{
          ...box(pick(plate)),
          background: s.plate,
          clipPath: left ? BEVEL_L : BEVEL_R,
          borderBottom: `3px solid ${s.accent}`,
          padding: '0 18px',
          color: s.text,
        }}
      >
        {/* Names hug the score side, as on broadcast overlays. */}
        <Fit size={30} style={{ flexDirection: left ? 'row-reverse' : 'row', gap: '0.33em' }}>
          {p.bracket && <span style={{ fontSize: '0.6em', fontWeight: 800, color: s.accent }}>[{p.bracket}]</span>}
          <span style={{ fontWeight: 800, letterSpacing: '0.017em' }}>{p.name}</span>
          {s.showTags && p.tag && (
            <span style={{ color: s.accent, fontSize: '0.73em', fontWeight: 700, letterSpacing: '0.07em' }}>{p.tag}</span>
          )}
        </Fit>
      </div>

      {country && (
        <div style={{ ...box(pick(G.flag)), background: s.plate, color: s.text, justifyContent: 'center', fontSize: 24, fontWeight: 800 }}>
          {s.countryStyle === 'code'
            ? p.country
            // eslint-disable-next-line @next/next/no-img-element
            : <img src={flagImageUrl(p.country)} alt={p.country} style={{ width: 34, height: 'auto' }} />}
        </div>
      )}

      <div style={{ ...box(pick(G.score)), background: s.accent, color: s.plate, justifyContent: 'center', fontSize: 36, fontWeight: 900 }}>
        {p.score}
      </div>
    </>
  )
}

/** The whole overlay on a transparent 1920x1080 frame. Scale it with a CSS transform to preview. */
export function Scoreboard({ state }: { state: OverlayState }) {
  const label = [state.round, state.format].filter(Boolean).join(' · ')
  return (
    <div style={{ position: 'relative', width: 1920, height: 1080, fontFamily: 'var(--font-sans), system-ui, sans-serif', fontVariantNumeric: 'tabular-nums' }}>
      <Side p={state.p1} left s={state} />
      <Side p={state.p2} left={false} s={state} />
      {label && (
        <div
          style={{
            boxSizing: 'border-box',
            position: 'absolute',
            top: G.tab.top,
            left: 960 - G.tab.width / 2,
            width: G.tab.width,
            height: G.tab.height,
            background: state.plate,
            color: state.text,
            borderBottom: `2px solid ${state.accent}`,
            display: 'flex',
            alignItems: 'center',
            fontWeight: 800,
            textTransform: 'uppercase',
            padding: '0 12px',
          }}
        >
          <Fit size={15} style={{ margin: '0 auto', letterSpacing: '0.1em' }}>{label}</Fit>
        </div>
      )}
    </div>
  )
}
