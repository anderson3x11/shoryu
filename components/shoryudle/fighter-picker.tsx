'use client'

import { useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface PickerFighter { id: string; name: string; img: string }

const BEVEL = 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))'
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')

/** Type-ahead character input: portraits in the list, arrows + Enter to pick. */
export function FighterPicker({ fighters, exclude, onPick, placeholder }: {
  fighters: PickerFighter[]
  exclude: string[]
  onPick: (id: string) => void
  placeholder: string
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)

  const matches = useMemo(() => {
    const q = fold(query)
    if (!q) return []
    const left = fighters.filter((f) => !exclude.includes(f.id))
    // Names starting with the query first, then the ones containing it.
    return [...left.filter((f) => fold(f.name).startsWith(q)), ...left.filter((f) => !fold(f.name).startsWith(q) && fold(f.name).includes(q))]
  }, [query, fighters, exclude])

  function pick(id: string) {
    onPick(id)
    setQuery('')
    setActive(0)
    input.current?.focus()
  }

  return (
    <div className="relative">
      <div className="relative bg-zinc-700 focus-within:bg-amber-400 transition-colors" style={{ clipPath: BEVEL }}>
        <div className="relative m-[2px] flex items-center gap-3 bg-zinc-900 px-4" style={{ clipPath: BEVEL }}>
          <Search className="w-5 h-5 shrink-0 text-zinc-500" aria-hidden />
          <input
            ref={input}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0) }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 120)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, matches.length - 1)) }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
              else if (e.key === 'Enter' && matches[active]) { e.preventDefault(); pick(matches[active].id) }
              else if (e.key === 'Escape') setOpen(false)
            }}
            placeholder={placeholder}
            aria-label={placeholder}
            role="combobox"
            aria-expanded={open && matches.length > 0}
            aria-controls="fighter-list"
            autoComplete="off"
            spellCheck={false}
            className="w-full h-14 bg-transparent text-lg text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
        </div>
      </div>
      {open && matches.length > 0 && (
        <ul id="fighter-list" role="listbox" className="absolute z-30 mt-1 w-full max-h-80 overflow-y-auto border border-zinc-700 bg-zinc-900 shadow-2xl">
          {matches.map((f, i) => (
            <li key={f.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseDown={(e) => { e.preventDefault(); pick(f.id) }}
                onMouseEnter={() => setActive(i)}
                className={cn('flex w-full items-center gap-3 px-3 py-2 text-left transition-colors', i === active ? 'bg-zinc-800 text-amber-400' : 'text-zinc-200')}
              >
                <span className="relative h-11 w-11 shrink-0 overflow-hidden bg-zinc-800">
                  <Image src={f.img} alt="" fill sizes="44px" className="object-cover object-top" unoptimized />
                </span>
                <span className="text-base font-semibold">{f.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
