import { CookieForm } from './cookie-form'

// Private page to swap the Buckler session cookie without a redeploy. Not linked anywhere.
export const metadata = { title: 'Cookie admin', robots: { index: false, follow: false } }

export default function CookieAdminPage() {
  return (
    <div className="max-w-xl mx-auto w-full space-y-6">
      <div className="flex items-center gap-3">
        <span className="block w-2 h-10 -skew-x-12 bg-amber-400 shrink-0" />
        <h1 className="font-bebas text-4xl tracking-widest text-zinc-100">Buckler cookie</h1>
      </div>
      <CookieForm />
    </div>
  )
}
