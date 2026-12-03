import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n/locales'
import { getDict } from '@/lib/i18n/dict'
import { SplashGame } from '@/components/shoryudle/splash-game'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = getDict(isLocale(locale) ? locale : DEFAULT_LOCALE)
  return { title: `Shoryudle: ${t.shoryudle.modes.splash.name}`, description: t.shoryudle.modes.splash.intro }
}

export default function Page() {
  return <SplashGame />
}
