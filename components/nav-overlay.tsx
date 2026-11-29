'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { useT, useHref } from '@/lib/i18n/context'

// "Overlay" in the desktop navbar: a small menu with the two stream tools. Under lg they are in <NavMenu />.
export function NavOverlay() {
  const t = useT()
  const href = useHref()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative shrink-0 hidden lg:block">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 text-base text-zinc-300 hover:text-zinc-100 transition-colors cursor-pointer"
      >
        {t.nav.overlay}
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div role="menu" className="absolute left-0 top-full mt-3 w-52 rounded-none border border-zinc-800 bg-zinc-900 shadow-2xl z-50">
          {([['/overlay', t.nav.scoreboard], ['/top8', t.nav.top8]] as const).map(([path, label]) => (
            <Link
              key={path}
              role="menuitem"
              href={href(path)}
              onClick={() => setOpen(false)}
              className="block px-4 py-3 text-sm text-zinc-300 hover:text-amber-400 hover:bg-zinc-800 transition-colors"
            >
              {label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
