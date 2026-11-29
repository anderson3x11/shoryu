'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { Copy, Check, Download } from 'lucide-react'
import { Picker } from '@/components/picker'
import { CHARACTERS, getCharacterImageUrl } from '@/lib/constants/characters'
import { COUNTRIES, flagImageUrl } from '@/lib/constants/flags'
import { DEFAULT_TOP8, encodeTop8, PLACEMENTS, type Top8Player, type Top8State } from '@/lib/top8'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

// The preview is the real PNG from /api/top8, re-requested a moment after the last edit
// (a render takes a few seconds, so not on every keystroke).
const PREVIEW_DELAY_MS = 700

const INPUT = 'w-full rounded-none border border-zinc-700 bg-zinc-900 px-3 h-10 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none'
const BUTTON = 'inline-flex items-center justify-center gap-1.5 rounded-none border border-zinc-700 bg-zinc-900 px-3 h-10 text-xs font-semibold uppercase tracking-wide text-zinc-300 hover:border-amber-400 hover:text-amber-400 transition-colors cursor-pointer'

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

const portrait = (slug: string, small: boolean) => (
  <span className={small ? 'relative w-6 h-6 shrink-0 overflow-hidden bg-zinc-800' : 'absolute inset-0'}>
    <Image src={getCharacterImageUrl(slug)} alt="" fill className="object-cover object-top" unoptimized />
  </span>
)

export function Top8Builder() {
  const t = useT().top8Page
  const [state, setState] = useState<Top8State>(DEFAULT_TOP8)
  const [src, setSrc] = useState(() => `/api/top8?d=${encodeTop8(DEFAULT_TOP8)}`)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const next = `/api/top8?d=${encodeTop8(state)}`
    if (next === src) return
    const timer = setTimeout(() => {
      setLoading(true)
      setSrc(next)
    }, PREVIEW_DELAY_MS)
    return () => clearTimeout(timer)
  }, [state, src])

  const setPlayer = (i: number, patch: Partial<Top8Player>) =>
    setState((s) => ({ ...s, players: s.players.map((p, j) => (j === i ? { ...p, ...patch } : p)) }))

  const charOptions = CHARACTERS.filter((c) => !c.hidden)
    .map((c) => ({ value: c.slug, label: c.name, icon: portrait(c.slug, false), buttonIcon: portrait(c.slug, true) }))
    .sort((a, b) => a.label.localeCompare(b.label))
  const countryOptions = COUNTRIES.map((c) => ({
    value: c.code,
    label: c.name,
    // eslint-disable-next-line @next/next/no-img-element
    icon: <img src={flagImageUrl(c.code)} alt="" className="h-3.5 w-auto shrink-0" />,
  }))

  async function copyLink() {
    await navigator.clipboard.writeText(`${window.location.origin}${src}`).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-6 items-start">
      <div className="space-y-4 order-2 lg:order-1">
        <Section title={t.event}>
          <Field label={t.eventName}>
            <input className={INPUT} value={state.event} maxLength={60} onChange={(e) => setState((s) => ({ ...s, event: e.target.value }))} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(['date', 'location', 'entrants'] as const).map((k) => (
              <Field key={k} label={t[k]}>
                <input
                  className={INPUT}
                  value={state[k]}
                  maxLength={k === 'entrants' ? 10 : 40}
                  inputMode={k === 'entrants' ? 'numeric' : undefined}
                  onChange={(e) => setState((s) => ({ ...s, [k]: e.target.value }))}
                />
              </Field>
            ))}
          </div>
        </Section>

        <Section title={t.players}>
          <div className="space-y-3">
            {state.players.map((p, i) => (
              <div key={i} className="grid grid-cols-[2.5rem_1fr] gap-2 items-start border-t border-zinc-800 pt-3 first:border-t-0 first:pt-0">
                <span className="font-bebas text-3xl text-amber-400 leading-10 text-center">{PLACEMENTS[i]}</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input aria-label={t.name} className={INPUT} value={p.name} maxLength={30} onChange={(e) => setPlayer(i, { name: e.target.value })} />
                  <Picker grid searchable searchPlaceholder={t.search} label={t.character} allLabel={t.noCharacter} value={p.char} options={charOptions} onChange={(v) => setPlayer(i, { char: v })} />
                  <Picker searchable searchPlaceholder={t.search} label={t.country} allLabel={t.noCountry} value={p.country} options={countryOptions} onChange={(v) => setPlayer(i, { country: v })} />
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title={t.style}>
          <div className="grid grid-cols-2 gap-2">
            {(['accent', 'background'] as const).map((k) => (
              <Field key={k} label={t[k]}>
                <input type="color" className="h-10 w-full cursor-pointer rounded-none border border-zinc-700 bg-zinc-900 p-1" value={state[k]} onChange={(e) => setState((s) => ({ ...s, [k]: e.target.value }))} />
              </Field>
            ))}
          </div>
        </Section>
      </div>

      <div className="space-y-4 order-1 lg:order-2 lg:sticky lg:top-20">
        <Section title={t.preview}>
          <div className="relative w-full aspect-video border border-zinc-800 bg-zinc-950">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={state.event} className={cn('absolute inset-0 w-full h-full transition-opacity', loading && 'opacity-50')} onLoad={() => setLoading(false)} onError={() => setLoading(false)} />
            {loading && (
              <span className="absolute bottom-2 right-2 bg-zinc-950/80 px-2 py-1 text-xs text-zinc-300">{t.rendering}</span>
            )}
          </div>
        </Section>
        <div className="flex flex-col sm:flex-row gap-2">
          <a href={`${src}&download=1`} download="top8.png" className={cn(BUTTON, 'flex-1 h-12 text-sm border-amber-400 text-amber-400')}>
            <Download size={16} /> {t.download}
          </a>
          <button type="button" className={cn(BUTTON, 'h-12')} onClick={copyLink}>
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? t.copied : t.copyLink}
          </button>
        </div>
      </div>
    </div>
  )
}
