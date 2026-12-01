'use client'

import { useState } from 'react'

const INPUT = 'w-full rounded-none border border-zinc-700 bg-zinc-900 px-3 h-10 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none'
const BUTTON = 'h-10 px-4 rounded-none border text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer disabled:opacity-50'

interface Status { valid: boolean; expiresAt: string | null; error?: string }

function describe(s: Status): string {
  if (s.error) return s.error === 'Unauthorized' ? 'Wrong secret.' : s.error
  if (!s.valid) return 'Invalid or expired: Buckler did not accept this cookie.'
  if (!s.expiresAt) return 'Valid.'
  const hours = Math.round((new Date(s.expiresAt).getTime() - Date.now()) / 3_600_000)
  return `Valid, expires ${new Date(s.expiresAt).toLocaleString()} (in ${hours} h).`
}

export function CookieForm() {
  const [secret, setSecret] = useState('')
  const [cookie, setCookie] = useState('')
  const [status, setStatus] = useState<Status | null>(null)
  const [busy, setBusy] = useState(false)

  async function call(method: 'GET' | 'POST') {
    setBusy(true)
    setStatus(null)
    try {
      const res = await fetch('/api/admin/cookie', {
        method,
        headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
        body: method === 'POST' ? JSON.stringify({ cookie }) : undefined,
      })
      setStatus(await res.json())
      if (method === 'POST' && res.ok) setCookie('')
    } catch {
      setStatus({ valid: false, expiresAt: null, error: 'Network error.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4 border border-zinc-800 bg-zinc-900/60 p-4">
      <label className="block space-y-1">
        <span className="text-[11px] uppercase tracking-wider text-zinc-500">Secret (CRON_SECRET)</span>
        <input type="password" className={INPUT} value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="current-password" />
      </label>
      <label className="block space-y-1">
        <span className="text-[11px] uppercase tracking-wider text-zinc-500">New buckler_id cookie</span>
        <input className={INPUT} value={cookie} onChange={(e) => setCookie(e.target.value)} placeholder="buckler_id value from DevTools" spellCheck={false} />
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <button type="button" disabled={busy || !secret || !cookie} onClick={() => call('POST')} className={`${BUTTON} flex-1 border-amber-400 text-amber-400 hover:bg-amber-400 hover:text-zinc-950`}>
          Save cookie
        </button>
        <button type="button" disabled={busy || !secret} onClick={() => call('GET')} className={`${BUTTON} border-zinc-700 text-zinc-300 hover:border-amber-400 hover:text-amber-400`}>
          Check current
        </button>
      </div>
      {busy && <p className="text-sm text-zinc-400">Asking Buckler...</p>}
      {status && <p className={`text-sm ${status.valid ? 'text-zinc-100' : 'text-red-400'}`}>{describe(status)}</p>}
    </div>
  )
}
