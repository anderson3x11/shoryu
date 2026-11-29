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
          // Names hug the score side, as on broadcast overlays.
          flexDirection: left ? 'row-reverse' : 'row',
          justifyContent: 'flex-start',
          gap: 10,
          padding: '0 18px',
          color: s.text,
        }}
      >
        {p.bracket && <span style={{ fontSize: 18, fontWeight: 800, color: s.accent, flexShrink: 0 }}>[{p.bracket}]</span>}
        <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: 0.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>
          {p.name}
        </span>
        {s.showTags && p.tag && (
          <span style={{ color: s.accent, fontSize: 22, fontWeight: 700, letterSpacing: 1.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flexShrink: 0, maxWidth: '45%' }}>{p.tag}</span>
        )}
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
            justifyContent: 'center',
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
            padding: '0 12px',
          }}
        >
          {/* Only the round shrinks: the format (FT2) always stays readable. */}
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{state.round}</span>
          {state.format && <span style={{ whiteSpace: 'pre', flexShrink: 0 }}>{state.round ? ` · ${state.format}` : state.format}</span>}
        </div>
      )}
    </div>
  )
}
