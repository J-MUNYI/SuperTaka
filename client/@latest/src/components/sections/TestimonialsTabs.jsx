import { Quote } from 'lucide-react'
import { testimonials } from '../../data/marketplace'

export default function TestimonialsTabs() {
  return (
    <section className="bg-brand-dark px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-brand-leaf">Testimonials</div>
            <h2 className="mt-2 font-display text-2xl font-bold">Trusted by circular teams</h2>
          </div>
          <div className="flex gap-2">
            {testimonials.map((item, index) => (
              <span
                key={item.name}
                className="h-1.5 w-8 rounded-full bg-brand-light/50"
                style={{ animation: `soft-pulse 3s ease-in-out ${index * 0.8}s infinite` }}
              />
            ))}
          </div>
        </div>
        <div className="overflow-hidden rounded-lg border border-brand-light bg-brand/50">
          <div className="flex animate-testimonial-slide">
            {testimonials.map((item) => (
              <article key={item.name} className="min-w-full p-6 sm:p-8">
                <Quote size={24} className="mb-5 text-brand-leaf" />
                <p className="max-w-3xl text-xl font-semibold leading-8 text-brand-pale">{item.quote}</p>
                <div className="mt-6 text-sm text-brand-mint">
                  <strong className="block text-white">{item.name}</strong>
                  {item.role}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
