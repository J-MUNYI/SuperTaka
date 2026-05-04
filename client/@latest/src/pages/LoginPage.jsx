export default function LoginPage() {
  return (
    <section className="max-w-md mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-brand-accent mb-2">Welcome back</div>
        <h1 className="font-display text-3xl font-bold text-brand-darkest">Sign in</h1>
      </div>
      <form className="card-base rounded-lg grid gap-4">
        <label className="grid gap-2 text-sm font-medium text-brand-dark">
          Email
          <input className="input-base" type="email" placeholder="you@supertaka.co.ke" />
        </label>
        <label className="grid gap-2 text-sm font-medium text-brand-dark">
          Password
          <input className="input-base" type="password" placeholder="••••••••" />
        </label>
        <button type="button" className="btn-primary">Sign in</button>
      </form>
    </section>
  )
}
