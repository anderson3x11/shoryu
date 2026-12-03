import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n/locales'
import { getDict } from '@/lib/i18n/dict'
import { ClassicGame } from '@/components/shoryudle/classic-game'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = getDict(isLocale(locale) ? locale : DEFAULT_LOCALE)
  return { ...t.meta.shoryudle }
}

export default function Page() {
  return <ClassicGame />
}
