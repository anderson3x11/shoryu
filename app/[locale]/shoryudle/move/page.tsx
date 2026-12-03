import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n/locales'
import { getDict } from '@/lib/i18n/dict'
import { MoveGame } from '@/components/shoryudle/move-game'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = getDict(isLocale(locale) ? locale : DEFAULT_LOCALE)
  return { title: `Shoryudle: ${t.shoryudle.modes.move.name}`, description: t.shoryudle.modes.move.intro }
}

export default function Page() {
  return <MoveGame />
}
