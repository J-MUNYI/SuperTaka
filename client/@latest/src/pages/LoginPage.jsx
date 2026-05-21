import { useState } from 'react'
import { ArrowRight, LockKeyhole, Mail, Building2, User, Sparkles, Eye, EyeOff, Phone } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { SuperTakaLogoFull } from '../components/ui/SuperTakaLogo'
import { useNavigate } from 'react-router-dom'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export default function LoginPage() {
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'

  // ── Form state — all fields start empty so the user types everything ──
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState('')
  // NOTE: `phone` is for the Kenyan mobile number; `businessName` is for the org/trade name
  const [phone, setPhone] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [role, setRole] = useState('generator') // generator | buyer | both
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const isSignUp = mode === 'signup'

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const endpoint = isSignUp ? '/api/auth/register' : '/api/auth/login'
      const body = isSignUp
        ? Object.fromEntries(Object.entries({
            email,
            password,
            name: name.trim(),
            phone: phone.trim(),
            businessName: businessName.trim(),
            role,
          }).filter(([, v]) => v !== ''))
        : { email, password }

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.message || `Request failed (${res.status})`)
      }

      localStorage.setItem('supertaka_token', data.token)
      localStorage.setItem('supertaka_user', JSON.stringify(data.user))
      setUser(data.user)
      navigate('/marketplace')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="min-h-screen bg-brand-dark px-4 py-8 text-white sm:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1fr_420px]">
        {/* ── Left hero column ── */}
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
            Turn waste streams into verified buyer matches across Kenya.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-brand-sky">
            Join the circular economy marketplace. Sign in to manage listings, track impact, and connect with verified buyers — or create a new account to get started.
          </p>
          <div className="mt-8 grid max-w-xl gap-3 sm:grid-cols-3">
            {[
              ['1,240+', 'Active listings'],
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

        {/* ── Sign In / Sign Up form ── */}
        <form className="rounded-lg border border-brand-light bg-white p-5 text-brand-darkest shadow-xl" onSubmit={handleSubmit}>
          <div className="mb-5">
            <div className="text-xs uppercase tracking-[0.2em] text-brand-accent mb-2">
              {isSignUp ? 'New to SuperTaka' : 'Welcome back'}
            </div>
            <h2 className="font-display text-2xl font-bold">
              {isSignUp ? 'Create your account' : 'Sign in'}
            </h2>
          </div>

          {error && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* ── Sign Up extras ── */}
          {isSignUp && (
            <>
              <label className="grid gap-2 text-sm font-medium text-brand-dark">
                Full name
                <span className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-accent" size={16} />
                  <input className="input-base pl-9" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" required />
                </span>
              </label>

              {/* ── Kenyan phone number (stored in `phone` state) ── */}
              <label className="mt-3 grid gap-2 text-sm font-medium text-brand-dark">
                Mobile number <span className="text-stone-400 font-normal">(optional)</span>
                <span className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-accent" size={16} />
                  <input
                    className="input-base pl-9"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0712 345 678 or +254 712 345 678"
                  />
                </span>
              </label>

              {/* ── Business / org name (stored separately as `businessName`) ── */}
              <label className="mt-3 grid gap-2 text-sm font-medium text-brand-dark">
                Business name <span className="text-stone-400 font-normal">(optional)</span>
                <span className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-accent" size={16} />
                  <input className="input-base pl-9" type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Green Farms Ltd" />
                </span>
              </label>

              {/* ── Role selector ── */}
              <div className="mt-3 grid gap-2">
                <label className="text-sm font-medium text-brand-dark">I am a …</label>
                <div className="flex gap-2">
                  {['generator', 'buyer', 'both'].map((r) => (
                    <button key={r} type="button" onClick={() => setRole(r)}
                      className={`flex-1 rounded-md px-3 py-2 text-xs font-medium border transition-colors ${
                        role === r ? 'bg-brand text-white border-brand' : 'bg-white text-brand-dark border-brand-pale hover:border-brand-light'
                      }`}
                    >
                      {r === 'generator' ? 'Waste generator' : r === 'buyer' ? 'Buyer / recycler' : 'Both'}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── Email ── */}
          <label className="mt-3 grid gap-2 text-sm font-medium text-brand-dark">
            Email
            <span className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-accent" size={16} />
              <input className="input-base pl-9" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@supertaka.co.ke" required />
            </span>
          </label>

          {/* ── Password with eye toggle ── */}
          <label className="mt-4 grid gap-2 text-sm font-medium text-brand-dark">
            Password
            <span className="text-stone-400 font-normal">({isSignUp ? 'min 6 characters' : ''})</span>
            <span className="relative">
              <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-accent" size={16} />
              <input
                className="input-base pl-9 pr-10"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignUp ? 'Create a password' : 'Your password'}
                required
                minLength={isSignUp ? 6 : undefined}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-brand-accent hover:text-brand-light transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </span>
          </label>

          <button type="submit" className="btn-primary mt-5 flex w-full items-center justify-center gap-2" disabled={loading}>
            {loading
              ? 'Please wait…'
              : isSignUp
                ? 'Create account'
                : 'Enter marketplace'
            }
            {!loading && <ArrowRight size={16} />}
          </button>

          <div className="mt-4 text-center">
            <button type="button"
              className="text-xs text-brand-light hover:text-white underline underline-offset-2"
              onClick={() => { setMode(isSignUp ? 'signin' : 'signup'); setError('') }}
            >
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
