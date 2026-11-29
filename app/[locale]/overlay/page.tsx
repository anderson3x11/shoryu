import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n/locales'
import { getDict } from '@/lib/i18n/dict'
import { OverlayBuilder } from './overlay-builder'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return { ...getDict(isLocale(locale) ? locale : DEFAULT_LOCALE).meta.overlay }
}

export default async function OverlayPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = getDict(isLocale(locale) ? locale : DEFAULT_LOCALE).overlayPage
  return (
    <div className="max-w-6xl mx-auto w-full space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="block w-2 h-10 sm:h-12 -skew-x-12 bg-amber-400 shrink-0" />
          <h1 className="font-bebas text-4xl sm:text-6xl tracking-widest text-zinc-100">{t.title}</h1>
        </div>
        <p className="text-sm text-zinc-300 max-w-3xl">{t.intro}</p>
      </div>
      <OverlayBuilder />
    </div>
  )
}
