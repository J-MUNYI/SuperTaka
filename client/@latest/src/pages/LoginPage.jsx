import { useState, useRef, useEffect, useCallback } from 'react'
import { ArrowRight, LockKeyhole, Mail, Building2, User, Eye, EyeOff, Phone } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { SuperTakaLogoFull, SuperTakaAiGreenCap } from '../components/ui/SuperTakaLogo'
import { useNavigate } from 'react-router-dom'
import { useAnimation, useInView } from 'motion/react'
import { motion as Motion } from 'motion/react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

const BoxReveal = ({ children, width = 'fit-content', boxColor, duration, overflow = 'hidden', position = 'relative', className }) => {
  const mainControls = useAnimation()
  const slideControls = useAnimation()
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  useEffect(() => {
    if (isInView) {
      slideControls.start('visible')
      mainControls.start('visible')
    } else {
      slideControls.start('hidden')
      mainControls.start('hidden')
    }
  }, [isInView, mainControls, slideControls])

  return (
    <section
      ref={ref}
      style={{ position, width, overflow }}
      className={className}
    >
      <Motion.div
        variants={{
          hidden: { opacity: 0, y: 75 },
          visible: { opacity: 1, y: 0 },
        }}
        initial='hidden'
        animate={mainControls}
        transition={{ duration: duration ?? 0.5, delay: 0.25 }}
      >
        {children}
      </Motion.div>
      <Motion.div
        variants={{ hidden: { left: 0 }, visible: { left: '100%' } }}
        initial='hidden'
        animate={slideControls}
        transition={{ duration: duration ?? 0.5, ease: 'easeIn' }}
        style={{
          position: 'absolute',
          top: 4,
          bottom: 4,
          left: 0,
          right: 0,
          zIndex: 20,
          background: boxColor || '#97C459',
          borderRadius: 4,
        }}
      />
    </section>
  )
}

const OrbitingCircles = ({ className, children, reverse = false, duration = 20, delay = 10, radius = 50, path = true }) => {
  return (
    <>
      {path && (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          version='1.1'
          className='pointer-events-none absolute inset-0 size-full'
        >
          <circle
            className='stroke-brand-mint/30 stroke-1'
            cx='50%'
            cy='50%'
            r={radius}
            fill='none'
          />
        </svg>
      )}
      <Motion.div
        className={`${reverse ? 'animate-orbit-reverse' : 'animate-orbit'}`}
        style={{
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
          width: `${radius * 2}px`,
          height: `${radius * 2}px`,
          position: 'absolute',
          left: '50%',
          top: '50%',
          marginLeft: `${-radius}px`,
          marginTop: `${-radius}px`,
        }}
      >
        <div className={`absolute ${className || ''}`} style={{
          width: '64px',
          height: '64px',
          top: 0,
          left: '50%',
          marginLeft: '-32px',
          marginTop: '-32px',
        }}>
          {children}
        </div>
      </Motion.div>
    </>
  )
}

const TechOrbitDisplay = ({ iconsArray, text = 'Supertaka' }) => {
  return (
    <section className='relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-lg'>
      <span className='pointer-events-none whitespace-pre-wrap bg-gradient-to-b from-brand-dark to-brand-accent bg-clip-text text-center text-7xl font-semibold leading-none text-transparent'>
        {text}
      </span>

      {iconsArray.map((icon, index) => (
        <OrbitingCircles
          key={index}
          className={icon.className}
          duration={icon.duration}
          delay={icon.delay}
          radius={icon.radius}
          path={icon.path}
          reverse={icon.reverse}
        >
          {icon.component()}
        </OrbitingCircles>
      ))}
    </section>
  )
}

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [role, setRole] = useState('generator')
  const [loading, setLoading] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [errors, setErrors] = useState({})
  const [passwordTouched, setPasswordTouched] = useState(false)

  const isSignUp = mode === 'signup'

  const passwordRequirements = [
    { label: 'At least 6 characters', test: password.length >= 6 },
    { label: 'Contains a letter', test: /[a-zA-Z]/.test(password) },
    { label: 'Contains a number', test: /\d/.test(password) },
  ]
  const passwordStrength = passwordRequirements.filter(r => r.test).length

  const validateForm = useCallback(() => {
    const currentErrors = {}
    const fields = [
      { label: 'email', value: email, type: 'email', required: true },
      { label: 'password', value: password, type: 'password', required: true },
    ]
    if (isSignUp) {
      fields.push({ label: 'name', value: name, type: 'text', required: true })
    }

    fields.forEach((field) => {
      if (field.required && !field.value) {
        currentErrors[field.label] = `${field.label.charAt(0).toUpperCase() + field.label.slice(1)} is required`
      }
      if (field.type === 'email' && field.value && !/\S+@\S+\.\S+/.test(field.value)) {
        currentErrors[field.label] = 'Invalid email address'
      }
      if (field.type === 'password' && field.value && field.value.length < 6) {
        currentErrors[field.label] = 'Password must be at least 6 characters'
      }
    })
    setErrors(currentErrors)
    return Object.keys(currentErrors).length === 0
  }, [email, password, name, isSignUp])

async function handleSubmit(e) {
    e.preventDefault()
    setLoginError('')

    if (!validateForm()) return

    setLoading(true)

    try {
      if (isSignUp) {
        const payload = Object.fromEntries(
          Object.entries({
            email: email.trim(),
            password,
            name: name.trim(),
            phone: phone.trim(),
            businessName: businessName.trim(),
            role,
          }).filter(([, v]) => v !== '')
        )

        const res = await fetch(`${API_BASE}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        })
        const data = await res.json()
        if (!res.ok || !data.success) throw new Error(data.message || `Register failed (${res.status})`)

        navigate('/marketplace')
      } else {
        await signIn(email, password)
        navigate('/marketplace')
      }
    } catch (err) {
      setLoginError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const orbitIcons = [
    { component: () => <SuperTakaLogoFull className="h-14 w-14" />, duration: 20, delay: -10, radius: 180, path: true },
    { component: () => <SuperTakaAiGreenCap size={56} />, duration: 25, delay: -5, radius: 120, path: true, reverse: true },
  ]

  return (
    <section className="flex min-h-screen w-full flex-col lg:flex-row">
      {/* Left side - Orbital animation with brand colors - 50% */}
      <div className="flex w-full items-center justify-center bg-gradient-to-br from-brand-dark via-brand-mid to-brand-dark p-8 lg:w-1/2 lg:border-r lg:border-brand-mint/20">
        <div className="relative aspect-square w-full max-w-[500px]">
          <TechOrbitDisplay iconsArray={orbitIcons} text="Supertaka" />
        </div>
      </div>

      {/* Right side - Login form with brand colors - 50% full bleed */}
      <div className="flex w-full flex-col items-center justify-center bg-gradient-to-br from-brand-mid via-brand-dark to-brand-dark p-8 lg:w-1/2">
        <form className="w-full max-w-md" onSubmit={handleSubmit}>
          <BoxReveal boxColor='#97C459' duration={0.3}>
            <div className="mb-8">
              <div className="mb-2 text-xs uppercase tracking-[0.2em] text-brand-mint">
                {isSignUp ? 'New to SuperTaka' : 'Welcome back'}
              </div>
              <h2 className="font-display text-3xl font-bold text-white">
                {isSignUp ? 'Create your account' : 'Sign in'}
              </h2>
            </div>
          </BoxReveal>

          {loginError && (
            <BoxReveal boxColor='#ef4444' duration={0.3}>
              <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {loginError}
              </div>
            </BoxReveal>
          )}

          {/* Sign Up extras */}
          {isSignUp && (
            <>
              <BoxReveal boxColor='#97C459' duration={0.3}>
                <label className="grid gap-2 text-sm font-medium text-white">
                  Full name
                  <span className="relative block">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-mint" size={18} />
                    <input
                      className="w-full rounded-md border border-brand-mint/50 bg-white/10 px-10 py-2.5 text-sm text-white placeholder:text-white/60 outline-none focus:border-brand-mint focus:ring-1 focus:ring-brand-mint transition-colors"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      required
                    />
                  </span>
                  {errors.name && <p className="text-red-300 text-xs mt-1">{errors.name}</p>}
                </label>
              </BoxReveal>

              <BoxReveal boxColor='#97C459' duration={0.3}>
                <label className="mt-4 grid gap-2 text-sm font-medium text-white">
                  Mobile number <span className="font-normal text-white/60">(optional)</span>
                  <span className="relative block">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-mint" size={18} />
                    <input
                      className="w-full rounded-md border border-brand-mint/50 bg-white/10 px-10 py-2.5 text-sm text-white placeholder:text-white/60 outline-none focus:border-brand-mint focus:ring-1 focus:ring-brand-mint transition-colors"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0712 345 678 or +254 712 345 678"
                    />
                  </span>
                </label>
              </BoxReveal>

              <BoxReveal boxColor='#97C459' duration={0.3}>
                <label className="mt-4 grid gap-2 text-sm font-medium text-white">
                  Business name <span className="font-normal text-white/60">(optional)</span>
                  <span className="relative block">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-mint" size={18} />
                    <input
                      className="w-full rounded-md border border-brand-mint/50 bg-white/10 px-10 py-2.5 text-sm text-white placeholder:text-white/60 outline-none focus:border-brand-mint focus:ring-1 focus:ring-brand-mint transition-colors"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Green Farms Ltd"
                    />
                  </span>
                </label>
              </BoxReveal>

              <BoxReveal boxColor='#97C459' duration={0.3}>
                <div className="mt-4 grid gap-2">
                  <label className="text-sm font-medium text-white">I am a …</label>
                  <div className="flex gap-2">
                    {['generator', 'buyer', 'both'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`flex-1 rounded-md px-3 py-2.5 text-xs font-medium border transition-colors ${
                          role === r ? 'bg-brand-dark text-brand-pale border-brand-mint' : 'bg-white/10 text-white border-brand-mint/50 hover:border-brand-mint'
                        }`}
                      >
                        {r === 'generator' ? 'Waste generator' : r === 'buyer' ? 'Buyer / recycler' : 'Both'}
                      </button>
                    ))}
                  </div>
                </div>
              </BoxReveal>
            </>
          )}

          {/* Email */}
          <BoxReveal boxColor='#97C459' duration={0.3}>
            <label className="mt-4 grid gap-2 text-sm font-medium text-white">
              Email
              <span className="relative block">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-mint" size={18} />
                <input
                  className="w-full rounded-md border border-brand-mint/50 bg-white/10 px-10 py-2.5 text-sm text-white placeholder:text-white/60 outline-none focus:border-brand-mint focus:ring-1 focus:ring-brand-mint transition-colors"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@supertaka.co.ke"
                  required
                />
              </span>
              {errors.email && <p className="text-red-300 text-xs mt-1">{errors.email}</p>}
            </label>
          </BoxReveal>

          {/* Password */}
          <BoxReveal boxColor='#97C459' duration={0.3}>
            <label className="mt-4 grid gap-2 text-sm font-medium text-white">
              Password
              <span className="font-normal text-white/60">{isSignUp ? 'Secure password requirements' : ''}</span>
              <span className="relative block">
                <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-mint" size={18} />
                <input
                  className="w-full rounded-md border border-brand-mint/50 bg-white/10 px-10 pr-10 py-2.5 text-sm text-white placeholder:text-white/60 outline-none focus:border-brand-mint focus:ring-1 focus:ring-brand-mint transition-colors"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setPasswordTouched(true)}
                  placeholder={isSignUp ? 'Create a password' : 'Your password'}
                  required
                  minLength={isSignUp ? 6 : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-brand-mint hover:text-white transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
              {errors.password && <p className="text-red-300 text-xs mt-1">{errors.password}</p>}
              {isSignUp && passwordTouched && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3].map((level) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          passwordStrength >= level ? (passwordStrength >= 2 ? 'bg-brand-mint' : passwordStrength === 1 ? 'bg-amber-400' : 'bg-red-400') : 'bg-white/20'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-[10px] text-white/60">
                    {passwordStrength === 0 && 'Weak password'}
                    {passwordStrength === 1 && 'Fair password'}
                    {passwordStrength === 2 && 'Good password'}
                    {passwordStrength === 3 && 'Strong password'}
                  </div>
                  <div className="text-[10px] text-white/60 mt-1">
                    {passwordRequirements.map((req, i) => (
                      <span key={i} className={req.test ? 'text-brand-mint' : 'text-white/40'}>
                        {req.test ? '✓ ' : '○ '}{req.label}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </label>
          </BoxReveal>

          <BoxReveal boxColor='#97C459' duration={0.3} overflow='visible'>
            <button
              type="submit"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-gradient-to-r from-brand-leaf to-brand-mint px-4 py-3 text-sm font-medium text-brand-dark transition-all hover:brightness-110 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Please wait…' : isSignUp ? 'Create account' : 'Enter marketplace'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </BoxReveal>

          <BoxReveal boxColor='#97C459' duration={0.3}>
            <div className="mt-6 text-center">
              <button
                type="button"
                className="text-sm text-brand-mint hover:underline"
                onClick={() => { setMode(isSignUp ? 'signin' : 'signup'); setLoginError('') }}
              >
                {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
              </button>
            </div>
          </BoxReveal>
        </form>
      </div>
    </section>
  )
}