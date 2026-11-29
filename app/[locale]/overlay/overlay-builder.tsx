'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Minus, Plus, ArrowLeftRight, RotateCcw, Copy, Check } from 'lucide-react'
import { Scoreboard } from '@/components/overlay/scoreboard'
import { Picker } from '@/components/picker'
import { COUNTRIES, flagImageUrl } from '@/lib/constants/flags'
import { DEFAULT_OVERLAY, type OverlayPlayer, type OverlayState } from '@/lib/overlay'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

// The overlay being edited lives in the URL hash (#id=...&key=...) so the control page can be
// bookmarked or reopened on another device; the key never goes to the server in a URL.
interface Link { id: string; key: string }
const SAVE_DELAY_MS = 400

function readHash(): Link | null {
  const p = new URLSearchParams(window.location.hash.slice(1))
  const id = p.get('id'), key = p.get('key')
  return id && key ? { id, key } : null
}

const INPUT = 'w-full rounded-none border border-zinc-700 bg-zinc-900 px-3 h-10 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none'
const BUTTON = 'inline-flex items-center justify-center gap-1.5 rounded-none border border-zinc-700 bg-zinc-900 px-3 h-10 text-xs font-semibold uppercase tracking-wide text-zinc-300 hover:border-amber-400 hover:text-amber-400 transition-colors cursor-pointer disabled:opacity-50'

// A labelled block of several buttons. Not a <label>: that would hand its whole text to the
// first button as its accessible name.
function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="space-y-1">
      <span className="block text-[11px] uppercase tracking-wider text-zinc-500">{label}</span>
      {children}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] uppercase tracking-wider text-zinc-500">{label}</span>
      {children}
    </label>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 border border-zinc-800 bg-zinc-900/60 p-4">
      <div className="flex items-center gap-2">
        <span className="block w-1.5 h-5 -skew-x-12 bg-amber-400" />
        <h2 className="font-bebas text-xl tracking-widest text-zinc-100 leading-none">{title}</h2>
      </div>
      {children}
    </section>
  )
}

export function OverlayBuilder() {
  const t = useT().overlayPage
  const [state, setState] = useState<OverlayState>(DEFAULT_OVERLAY)
  const [link, setLink] = useState<Link | null>(null)
  const [status, setStatus] = useState<'idle' | 'creating' | 'saving' | 'saved' | 'failed'>('idle')
  const [copied, setCopied] = useState<string | null>(null)
  const loaded = useRef(false)

  // Reopening a control link: load that overlay's saved state.
  useEffect(() => {
    const l = readHash()
    if (!l) { loaded.current = true; return }
    fetch(`/api/overlay/${l.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { state: OverlayState } | null) => {
        if (d) { setState(d.state); setLink(l) }
        loaded.current = true
      })
      .catch(() => { loaded.current = true })
  }, [])

  // Once the overlay exists, every edit is saved (debounced) and the OBS source picks it up.
  useEffect(() => {
    if (!link || !loaded.current) return
    const timer = setTimeout(() => {
      setStatus('saving')
      fetch(`/api/overlay/${link.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-overlay-key': link.key },
        body: JSON.stringify(state),
      })
        .then((r) => setStatus(r.ok ? 'saved' : 'failed'))
        .catch(() => setStatus('failed'))
    }, SAVE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [state, link])

  async function create() {
    setStatus('creating')
    const r = await fetch('/api/overlay', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state) }).catch(() => null)
    const d = r?.ok ? ((await r.json()) as Link) : null
    if (!d) { setStatus('failed'); return }
    window.history.replaceState(null, '', `#id=${d.id}&key=${d.key}`)
    setLink(d)
    setStatus('saved')
  }

  function startOver() {
    window.history.replaceState(null, '', window.location.pathname)
    setLink(null)
    setState(DEFAULT_OVERLAY)
    setStatus('idle')
  }

  const setPlayer = (side: 'p1' | 'p2', patch: Partial<OverlayPlayer>) =>
    setState((s) => ({ ...s, [side]: { ...s[side], ...patch } }))

  async function copy(text: string) {
    await navigator.clipboard.writeText(text).catch(() => {})
    setCopied(text)
    setTimeout(() => setCopied(null), 1500)
  }

  const origin = typeof window === 'undefined' ? '' : window.location.origin
  const obsUrl = link ? `${origin}/live/overlay/${link.id}` : ''
  const controlUrl = link ? `${origin}${typeof window === 'undefined' ? '' : window.location.pathname}#id=${link.id}&key=${link.key}` : ''

  const countryOptions = COUNTRIES.map((c) => ({
    value: c.code,
    label: c.name,
    // eslint-disable-next-line @next/next/no-img-element
    icon: <img src={flagImageUrl(c.code)} alt="" className="h-3.5 w-auto shrink-0" />,
  }))

  const playerForm = (side: 'p1' | 'p2', title: string) => {
    const p = state[side]
    return (
      <Section title={title}>
        <div className="grid grid-cols-[1fr_7rem] gap-2">
          <Field label={t.name}>
            <input className={INPUT} value={p.name} maxLength={40} onChange={(e) => setPlayer(side, { name: e.target.value })} />
          </Field>
          <Field label={t.tag}>
            <input className={INPUT} value={p.tag} maxLength={16} onChange={(e) => setPlayer(side, { tag: e.target.value })} />
          </Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2 items-end">
          <Field label={t.country}>
            <Picker searchable searchPlaceholder={t.searchCountry} label={t.country} allLabel={t.noCountry} value={p.country} options={countryOptions} onChange={(v) => setPlayer(side, { country: v })} />
          </Field>
          <Group label={t.score}>
            <div className="flex items-center gap-1">
              <button type="button" aria-label="-1" className={BUTTON} onClick={() => setPlayer(side, { score: Math.max(0, p.score - 1) })}><Minus size={14} /></button>
              <span className="w-12 text-center font-bebas text-3xl tabular-nums text-zinc-100">{p.score}</span>
              <button type="button" aria-label="+1" className={BUTTON} onClick={() => setPlayer(side, { score: Math.min(99, p.score + 1) })}><Plus size={14} /></button>
            </div>
          </Group>
        </div>
        <Group label={t.bracket}>
          <div className="flex gap-1">
            {(['', 'W', 'L'] as const).map((b) => (
              <button
                key={b || 'none'}
                type="button"
                onClick={() => setPlayer(side, { bracket: b })}
                className={cn(BUTTON, 'flex-1', p.bracket === b && 'border-amber-400 text-amber-400')}
              >
                {b === '' ? t.none : b === 'W' ? t.winners : t.losers}
              </button>
            ))}
          </div>
        </Group>
      </Section>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-6 items-start">
      <div className="space-y-4 order-2 lg:order-1">
        {playerForm('p1', t.player1)}
        {playerForm('p2', t.player2)}

        <div className="flex flex-wrap gap-2">
          <button type="button" className={BUTTON} onClick={() => setState((s) => ({ ...s, p1: s.p2, p2: s.p1 }))}>
            <ArrowLeftRight size={14} /> {t.swap}
          </button>
          <button type="button" className={BUTTON} onClick={() => setState((s) => ({ ...s, p1: { ...s.p1, score: 0 }, p2: { ...s.p2, score: 0 } }))}>
            <RotateCcw size={14} /> {t.resetScores}
          </button>
        </div>

        <Section title={t.match}>
          <div className="grid grid-cols-[1fr_7rem] gap-2">
            <Field label={t.round}>
              <input className={INPUT} value={state.round} maxLength={40} onChange={(e) => setState((s) => ({ ...s, round: e.target.value }))} />
            </Field>
            <Field label={t.format}>
              <input className={INPUT} value={state.format} maxLength={12} onChange={(e) => setState((s) => ({ ...s, format: e.target.value }))} />
            </Field>
          </div>
        </Section>

        <Section title={t.style}>
          <div className="grid grid-cols-3 gap-2">
            {(['accent', 'plate', 'text'] as const).map((k) => (
              <Field key={k} label={t[k]}>
                <input type="color" className="h-10 w-full cursor-pointer rounded-none border border-zinc-700 bg-zinc-900 p-1" value={state[k]} onChange={(e) => setState((s) => ({ ...s, [k]: e.target.value }))} />
              </Field>
            ))}
          </div>
          <Group label={t.countryStyle}>
            <div className="flex gap-1">
              {(['flag', 'code'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setState((s) => ({ ...s, countryStyle: v }))}
                  className={cn(BUTTON, 'flex-1', state.countryStyle === v && 'border-amber-400 text-amber-400')}
                >
                  {v === 'flag' ? t.styleFlag : t.styleCode}
                </button>
              ))}
            </div>
          </Group>
          <div className="flex flex-wrap gap-4 text-sm text-zinc-300">
            {(['showFlags', 'showTags'] as const).map((k) => (
              <label key={k} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="accent-amber-400" checked={state[k]} onChange={(e) => setState((s) => ({ ...s, [k]: e.target.checked }))} />
                {t[k]}
              </label>
            ))}
          </div>
        </Section>
      </div>

      <div className="space-y-4 order-1 lg:order-2 lg:sticky lg:top-20">
        <Section title={t.preview}>
          <Preview state={state} />
        </Section>

        {!link ? (
          <button type="button" onClick={create} disabled={status === 'creating'} className={cn(BUTTON, 'w-full h-12 text-sm border-amber-400 text-amber-400')}>
            {status === 'creating' ? t.creating : t.create}
          </button>
        ) : (
          <div className="space-y-3 border border-zinc-800 bg-zinc-900/60 p-4">
            {[{ label: t.obsUrl, url: obsUrl }, { label: t.controlUrl, url: controlUrl }].map(({ label, url }) => (
              <Field key={label} label={label}>
                <div className="flex gap-2">
                  <input readOnly className={cn(INPUT, 'font-mono text-xs')} value={url} onFocus={(e) => e.target.select()} />
                  <button type="button" className={BUTTON} onClick={() => copy(url)}>
                    {copied === url ? <Check size={14} /> : <Copy size={14} />} {copied === url ? t.copied : t.copy}
                  </button>
                </div>
              </Field>
            ))}
            <p className="text-xs text-zinc-400">{t.obsHelp}</p>
            <div className="flex items-center justify-between gap-3">
              <span className={cn('text-xs', status === 'failed' ? 'text-red-400' : 'text-zinc-400')}>
                {status === 'saving' ? t.saving : status === 'failed' ? t.saveFailed : t.saved}
              </span>
              <button type="button" className={BUTTON} onClick={startOver}>{t.newOverlay}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// The real 1920x1080 overlay, scaled to the column width, over a 1080p SF6 training stage capture
// (public/overlay/preview.webp) so organizers see exactly where it lands on the game HUD.
function Preview({ state }: { state: OverlayState }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.4)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1920))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div
      ref={box}
      className="relative w-full aspect-video overflow-hidden border border-zinc-800 bg-zinc-800"
    >
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', position: 'absolute', inset: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/overlay/preview.webp" alt="" width={1920} height={1080} style={{ position: 'absolute', top: 0, left: 0, width: 1920, height: 1080, maxWidth: 'none' }} />
        <div style={{ position: 'absolute', inset: 0 }}>
          <Scoreboard state={state} />
        </div>
      </div>
    </div>
  )
}
