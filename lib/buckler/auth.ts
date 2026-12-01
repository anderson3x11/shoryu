// Buckler uses Next.js SSR - all player data is in __NEXT_DATA__ on page HTML.
// Auth requires Capcom ID OAuth (Auth0), whose login page sits behind a Cloudflare bot check, so
// the session cookie can't be renewed by the server: it's pasted by hand, and we make that easy.
//
// To get a cookie:
// 1. Log in at https://www.streetfighter.com/6/buckler
// 2. Open DevTools → Application → Cookies → www.streetfighter.com
// 3. Copy the `buckler_id` cookie value
// 4. Paste it on /a9 (the cookie admin page) (stored in Supabase `app_settings`, no redeploy needed).
//    BUCKLER_COOKIE in the environment is only the fallback when the table has none.
import { supabase } from '@/lib/supabase/client'

const BUCKLER_BASE = 'https://www.streetfighter.com/6/buckler'
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
const KEY = 'buckler_cookie'
const TTL_MS = 60_000

let cached: { cookie: string | null; at: number } | null = null

const normalize = (raw: string) => {
  const v = raw.trim().replace(/^buckler_id=/, '').replace(/;.*$/, '').trim()
  return v ? `buckler_id=${v}` : null
}

/** The current session cookie: the one saved from /a9, else BUCKLER_COOKIE. */
export async function getSessionCookie(): Promise<string | null> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.cookie
  const { data } = await supabase.from('app_settings').select('value').eq('key', KEY).maybeSingle()
  const cookie = normalize(data?.value ?? '') ?? normalize(process.env.BUCKLER_COOKIE ?? '')
  cached = { cookie, at: Date.now() }
  return cookie
}

export interface CookieStatus {
  valid: boolean
  expiresAt: string | null   // ISO date the session ends (Buckler's own cookie expiry)
}

/**
 * Asks Buckler about a cookie. Its login entry point re-sends a logged-in session cookie as is,
 * with the session's fixed expiry; a dead one is swapped for a new anonymous cookie. A profile
 * request then confirms the session really serves player data.
 */
export async function checkCookie(cookie: string): Promise<CookieStatus> {
  const headers = { Cookie: cookie, 'User-Agent': UA }
  const entry = await fetch(`${BUCKLER_BASE}/en/auth/loginep?redirect_url=/`, { headers, redirect: 'manual', cache: 'no-store' })
  const set = entry.headers.getSetCookie().find((s) => s.startsWith('buckler_id='))
  const same = !set || set.split(';')[0] === cookie
  const expires = set?.match(/Expires=([^;]+)/i)?.[1]
  const expiresAt = same && expires ? new Date(expires).toISOString() : null
  if (!same) return { valid: false, expiresAt: null }

  // Any existing player works: it only proves the session is logged in.
  const profile = await fetch(`${BUCKLER_BASE}/en/profile/3004696500`, { headers, cache: 'no-store' })
  const html = profile.ok ? await profile.text() : ''
  return { valid: html.includes('fighter_banner_info'), expiresAt }
}

/** Verifies then stores a pasted cookie. Returns its status; only a valid cookie is saved. */
export async function saveSessionCookie(raw: string): Promise<CookieStatus> {
  const cookie = normalize(raw)
  if (!cookie) return { valid: false, expiresAt: null }
  const status = await checkCookie(cookie)
  if (!status.valid) return status
  const { error } = await supabase.from('app_settings')
    .upsert({ key: KEY, value: cookie, updated_at: new Date().toISOString() })
  if (error) throw new Error(error.message)
  cached = { cookie, at: Date.now() }
  return status
}

/** Posts to the Discord webhook in DISCORD_WEBHOOK_URL, if set. Never throws. */
export async function alert(message: string): Promise<void> {
  const url = process.env.DISCORD_WEBHOOK_URL
  if (!url) { console.warn('[buckler] alert (no DISCORD_WEBHOOK_URL):', message); return }
  await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: message }),
  }).catch((e) => console.error('[buckler] alert failed:', e))
}
