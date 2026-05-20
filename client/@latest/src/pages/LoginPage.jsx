import { useState } from 'react'
import { ArrowRight, LockKeyhole, Mail, Recycle, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { SuperTakaLogoFull } from '../components/ui/SuperTakaLogo'
import { useNavigate } from 'react-router-dom'

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('joan@supertaka.co.ke')

  return (
    <section className="min-h-screen bg-brand-dark px-4 py-8 text-white sm:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1fr_420px]">
        <div>
          <div className="mb-6 flex items-center gap-3">
            <SuperTakaLogoFull className="h-16 w-28" />
            <span className="text-xs uppercase tracking-[0.24em] text-brand-leaf">SuperTaka</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-light bg-brand-mid px-3 py-1 text-xs text-brand-mint">
            <Sparkles size={13} />
            AI circular marketplace
          </div>
          <h1 className="mt-5 max-w-2xl font-display text-4xl font-bold leading-tight sm:text-5xl">
            Sign in to turn waste streams into verified buyer matches.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-brand-sky">
            Marketplace access starts here so listings, matches, messages, and impact data stay tied to the right operator.
          </p>
          <div className="mt-8 grid max-w-xl gap-3 sm:grid-cols-3">
            {[
              ['1,240', 'Active listings'],
              ['380+', 'Verified buyers'],
              ['94%', 'AI match rate'],
            ].map(([value, label]) => (
              <div key={label} className="rounded-md border border-brand-light bg-brand/60 p-4">
                <div className="text-2xl font-bold text-brand-leaf">{value}</div>
                <div className="mt-1 text-xs text-brand-mint">{label}</div>
              </div>
            ))}
          </div>
        </div>
        <form className="rounded-lg border border-brand-light bg-white p-5 text-brand-darkest shadow-xl">
          <div className="mb-5">
            <div className="text-xs uppercase tracking-[0.2em] text-brand-accent mb-2">Welcome back</div>
            <h2 className="font-display text-2xl font-bold">Sign in</h2>
          </div>
          <label className="grid gap-2 text-sm font-medium text-brand-dark">
            Email
            <span className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-accent" size={16} />
              <input
                className="input-base pl-9"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@supertaka.co.ke"
              />
            </span>
          </label>
          <label className="mt-4 grid gap-2 text-sm font-medium text-brand-dark">
            Password
            <span className="relative">
              <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-accent" size={16} />
              <input className="input-base pl-9" type="password" placeholder="Demo password" />
            </span>
          </label>
          <button
            type="button"
            className="btn-primary mt-5 flex w-full items-center justify-center gap-2"
            onClick={() => {
              signIn(email)
              navigate('/marketplace')
            }}
          >
            Enter marketplace
            <ArrowRight size={16} />
          </button>
          <div className="mt-4 flex items-start gap-2 rounded-md bg-brand-foam p-3 text-xs leading-5 text-brand-light">
            <Recycle size={15} className="mt-0.5 shrink-0" />
            Demo mode: use any email to access the platform while backend auth is added later.
          </div>
        </form>
      </div>
    </section>
  )
}
