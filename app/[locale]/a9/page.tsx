import { CookieForm } from './cookie-form'

// Buckler cookie admin, kept vague on purpose (neutral path, title and labels; nothing shows
// before the secret is accepted). Not linked anywhere, not indexed.
export const metadata = { title: { absolute: 'Shoryu' }, robots: { index: false, follow: false } }

export default function CookieAdminPage() {
  return (
    <div className="max-w-sm mx-auto w-full pt-16">
      <CookieForm />
    </div>
  )
}
