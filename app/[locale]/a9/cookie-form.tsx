'use client'

import { useState } from 'react'

const INPUT = 'w-full rounded-none border border-zinc-700 bg-zinc-900 px-3 h-10 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none'
const BUTTON = 'h-10 px-4 rounded-none border border-zinc-700 text-xs font-semibold uppercase tracking-wide text-zinc-300 hover:border-amber-400 hover:text-amber-400 transition-colors cursor-pointer disabled:opacity-50'

interface Status { valid: boolean; expiresAt: string | null; error?: string }

// Deliberately terse: someone landing here without the secret learns nothing.
function describe(s: Status): string {
  if (!s.valid) return 'Rejected.'
  if (!s.expiresAt) return 'OK.'
  const hours = Math.round((new Date(s.expiresAt).getTime() - Date.now()) / 3_600_000)
  return `OK until ${new Date(s.expiresAt).toLocaleString()} (${hours} h).`
}

export function CookieForm() {
  const [secret, setSecret] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [value, setValue] = useState('')
  const [status, setStatus] = useState<Status | null>(null)
  const [denied, setDenied] = useState(false)
  const [busy, setBusy] = useState(false)

  async function call(method: 'GET' | 'POST') {
    setBusy(true)
    setStatus(null)
    setDenied(false)
    try {
      const res = await fetch('/api/a9', {
        method,
        headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
        body: method === 'POST' ? JSON.stringify({ cookie: value }) : undefined,
      })
      if (res.status === 401 || res.status === 429) { setDenied(true); setUnlocked(false); return }
      setUnlocked(true)
      setStatus(await res.json())
      if (method === 'POST' && res.ok) setValue('')
    } catch {
      setDenied(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); call(unlocked && value ? 'POST' : 'GET') }}>
      <input type="password" aria-label="Key" className={INPUT} value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="current-password" />
      {unlocked && (
        <input aria-label="Value" className={INPUT} value={value} onChange={(e) => setValue(e.target.value)} spellCheck={false} autoComplete="off" />
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={busy || !secret} className={`${BUTTON} flex-1`}>
          {unlocked && value ? 'Save' : 'OK'}
        </button>
      </div>
      {denied && <p className="text-sm text-zinc-500">Denied.</p>}
      {status && <p className={`text-sm ${status.valid ? 'text-zinc-300' : 'text-red-400'}`}>{describe(status)}</p>}
    </form>
  )
}
