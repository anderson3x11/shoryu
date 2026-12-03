import type { ReactNode } from 'react'
import { ModeTabs } from '@/components/shoryudle/mode-tabs'

export default function ShoryudleLayout({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-4xl mx-auto w-full space-y-6">
      <ModeTabs />
      {children}
    </div>
  )
}
