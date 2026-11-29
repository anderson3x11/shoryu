import { notFound } from 'next/navigation'
import { getOverlay } from '@/lib/supabase/overlays'
import { LiveOverlay } from './live-overlay'

export const dynamic = 'force-dynamic'

// The OBS browser source (1920x1080). Renders the saved state, then keeps polling for edits.
export default async function LiveOverlayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[A-Za-z0-9_-]{12}$/.test(id)) notFound()
  const overlay = await getOverlay(id)
  if (!overlay) notFound()
  return <LiveOverlay id={id} initial={overlay.state} />
}
