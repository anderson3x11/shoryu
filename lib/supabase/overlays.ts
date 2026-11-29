import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { supabase } from './client'
import { sanitizeOverlay, type OverlayState } from '@/lib/overlay'

// An overlay is a public id (in the OBS browser source URL) plus a secret edit key that only the
// organizer's control page holds. Only the key's hash is stored.
const hash = (key: string) => createHash('sha256').update(key).digest('hex')
const token = (bytes: number) => randomBytes(bytes).toString('base64url')

export async function createOverlay(state: OverlayState): Promise<{ id: string; key: string } | null> {
  const id = token(9)
  const key = token(24)
  const { error } = await supabase.from('overlays').insert({ id, key_hash: hash(key), state })
  return error ? null : { id, key }
}

export async function getOverlay(id: string): Promise<{ state: OverlayState; updatedAt: number } | null> {
  const { data } = await supabase.from('overlays').select('state, updated_at').eq('id', id).maybeSingle()
  return data ? { state: sanitizeOverlay(data.state), updatedAt: new Date(data.updated_at).getTime() } : null
}

/** false when the overlay doesn't exist or the key doesn't match. */
export async function updateOverlay(id: string, key: string, state: OverlayState): Promise<boolean> {
  const { data } = await supabase.from('overlays').select('key_hash').eq('id', id).maybeSingle()
  if (!data) return false
  const a = Buffer.from(data.key_hash, 'hex')
  const b = Buffer.from(hash(key), 'hex')
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false
  const { error } = await supabase.from('overlays').update({ state, updated_at: new Date().toISOString() }).eq('id', id)
  return !error
}
