import type { Metadata } from 'next'
import { Barlow } from 'next/font/google'

// Root layout for the OBS browser sources: transparent page, no site chrome, no global styles.
const barlow = Barlow({ weight: ['600', '700', '800', '900'], variable: '--font-sans', subsets: ['latin'] })

export const metadata: Metadata = { title: 'Shoryu overlay', robots: { index: false, follow: false } }

export default function LiveLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={barlow.variable}>
      <body style={{ margin: 0, background: 'transparent', overflow: 'hidden' }}>{children}</body>
    </html>
  )
}
