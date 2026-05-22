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
            className='stroke-brand-leaf/20 stroke-1'
            cx='50%'
            cy='50%'
            r={radius}
            fill='none'
          />
        </svg>
      )}
      <section
        style={{
          '--duration': duration,
          '--radius': radius,
          '--delay': -delay,
        }}
        className={`absolute flex size-full transform-gpu animate-orbit items-center justify-center rounded-full border bg-brand/10 [animation-delay:calc(var(--delay)*1000ms)] ${
          reverse ? '[animation-direction:reverse]' : ''
        } ${className || ''}`}
      >
        {children}
      </section>
    </>
  )
}

const TechOrbitDisplay = ({ iconsArray, text = 'SuperTaka' }) => {
  return (
    <section className='relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-lg'>
      <span className='pointer-events-none whitespace-pre-wrap bg-gradient-to-b from-brand-dark to-brand-accent/80 bg-clip-text text-center text-7xl font-semibold leading-none text-transparent'>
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

  const isSignUp = mode === 'signup'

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
          body: JSON.stringify(payload),
        })
        const data = await res.json()
        if (!res.ok || !data.success) throw new Error(data.message || `Register failed (${res.status})`)

        localStorage.setItem('supertaka_token', data.token)
        localStorage.setItem('supertaka_user', JSON.stringify(data.user))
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
    { component: () => <SuperTakaAiGreenCap size={40} />, duration: 20, delay: -5, radius: 120, path: false },
    { component: () => <SuperTakaLogoFull className="h-10 w-10" />, duration: 25, delay: -3, radius: 150, path: false, reverse: true },
    { component: () => <div className="text-xs font-bold text-brand-leaf">AI</div>, duration: 30, delay: -10, radius: 80, path: false },
  ]

  return (
    <section className="min-h-screen bg-brand-dark px-4 py-8 text-white sm:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1fr_420px]">
        {/* Left: Animated orbit display */}
        <div className="hidden lg:flex h-full w-full items-center justify-center">
          <div className="relative h-[500px] w-[500px]">
            <TechOrbitDisplay iconsArray={orbitIcons} text="SuperTaka" />
          </div>
        </div>

        {/* Right: Form */}
        <form className="rounded-lg border border-brand-light bg-white p-5 text-brand-darkest shadow-xl w-full" onSubmit={handleSubmit}>
          <BoxReveal boxColor='var(--skeleton)' duration={0.3}>
            <div className="mb-5">
              <div className="text-xs uppercase tracking-[0.2em] text-brand-accent mb-2">
                {isSignUp ? 'New to SuperTaka' : 'Welcome back'}
              </div>
              <h2 className="font-display text-2xl font-bold">
                {isSignUp ? 'Create your account' : 'Sign in'}
              </h2>
            </div>
          </BoxReveal>

          {loginError && (
            <BoxReveal boxColor='var(--skeleton)' duration={0.3}>
              <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {loginError}
              </div>
            </BoxReveal>
          )}

          {/* Sign Up extras */}
          {isSignUp && (
            <>
              <BoxReveal boxColor='var(--skeleton)' duration={0.3}>
                <label className="grid gap-2 text-sm font-medium text-brand-dark">
                  Full name
                  <span className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-accent" size={16} />
                    <input
                      className="input-base pl-9"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      required
                    />
                  </span>
                  {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
                </label>
              </BoxReveal>

              <BoxReveal boxColor='var(--skeleton)' duration={0.3}>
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
              </BoxReveal>

              <BoxReveal boxColor='var(--skeleton)' duration={0.3}>
                <label className="mt-3 grid gap-2 text-sm font-medium text-brand-dark">
                  Business name <span className="text-stone-400 font-normal">(optional)</span>
                  <span className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-accent" size={16} />
                    <input
                      className="input-base pl-9"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Green Farms Ltd"
                    />
                  </span>
                </label>
              </BoxReveal>

              <BoxReveal boxColor='var(--skeleton)' duration={0.3}>
                <div className="mt-3 grid gap-2">
                  <label className="text-sm font-medium text-brand-dark">I am a …</label>
                  <div className="flex gap-2">
                    {['generator', 'buyer', 'both'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`flex-1 rounded-md px-3 py-2 text-xs font-medium border transition-colors ${
                          role === r ? 'bg-brand text-white border-brand' : 'bg-white text-brand-dark border-brand-pale hover:border-brand-light'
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
          <BoxReveal boxColor='var(--skeleton)' duration={0.3}>
            <label className="mt-3 grid gap-2 text-sm font-medium text-brand-dark">
              Email
              <span className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-accent" size={16} />
                <input
                  className="input-base pl-9"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@supertaka.co.ke"
                  required
                />
              </span>
              {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}
            </label>
          </BoxReveal>

          {/* Password */}
          <BoxReveal boxColor='var(--skeleton)' duration={0.3}>
            <label className="mt-4 grid gap-2 text-sm font-medium text-brand-dark">
              Password
              <span className="text-stone-400 font-normal">{isSignUp ? ' — min 6 characters' : ''}</span>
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
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-brand-accent hover:text-brand-light transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
              {errors.password && <p className="text-red-500 text-xs">{errors.password}</p>}
            </label>
          </BoxReveal>

          <BoxReveal boxColor='var(--skeleton)' duration={0.3} overflow='visible'>
            <button
              type="submit"
              className="bg-gradient-to-br relative group/btn from-zinc-200 dark:from-zinc-900 dark:to-zinc-900 to-zinc-200 block dark:bg-zinc-800 w-full text-black dark:text-white rounded-md h-10 font-medium shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:shadow-[0px_1px_0px_0px_var(--zinc-800)_inset,0px_-1px_0px_0px_var(--zinc-800)_inset] outline-hidden hover:cursor-pointer mt-5 flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? 'Please wait…' : isSignUp ? 'Create account' : 'Enter marketplace'}
              {!loading && <ArrowRight size={16} />}
              <span className="group-hover/btn:opacity-100 block transition duration-500 opacity-0 absolute h-px w-full -bottom-px inset-x-0 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
              <span className="group-hover/btn:opacity-100 blur-sm block transition duration-500 opacity-0 absolute h-px w-1/2 mx-auto -bottom-px inset-x-10 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
            </button>
          </BoxReveal>

          <BoxReveal boxColor='var(--skeleton)' duration={0.3}>
            <div className="mt-4 text-center hover:cursor-pointer">
              <button
                type="button"
                className="text-sm text-blue-500 hover:cursor-pointer outline-hidden"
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