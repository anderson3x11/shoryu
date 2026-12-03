import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n/locales'
import { getDict } from '@/lib/i18n/dict'
import { FramesGame } from '@/components/shoryudle/frames-game'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = getDict(isLocale(locale) ? locale : DEFAULT_LOCALE)
  return { title: `Shoryudle: ${t.shoryudle.modes.frames.name}`, description: t.shoryudle.modes.frames.intro }
}

export default function Page() {
  return <FramesGame />
}
