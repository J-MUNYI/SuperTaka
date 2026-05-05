import { Camera, CheckCircle2, MapPin, Sparkles, Truck } from 'lucide-react'
import { counties, wasteTypes } from '../data/marketplace'

export default function PostWastePage() {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-brand-accent mb-2">Create listing</div>
        <h1 className="font-display text-3xl font-bold text-brand-darkest">List a waste stream</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
          Structured listings help SuperTaka match the right buyers and reduce back-and-forth before collection.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <form className="card-base rounded-lg grid gap-5">
          <Step title="1. Waste details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Waste title">
                <input className="input-base" placeholder="Sugarcane bagasse" />
              </Field>
              <Field label="Waste type">
                <select className="input-base" defaultValue="">
                  <option value="" disabled>Select type</option>
                  {wasteTypes.map((type) => (
                    <option key={type.label}>{type.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Quantity">
                <input className="input-base" placeholder="2,000 kg" />
              </Field>
              <Field label="Condition">
                <input className="input-base" placeholder="Dry, clean, sorted, baled..." />
              </Field>
            </div>
            <Field label="Description">
              <textarea className="input-base min-h-28 resize-y" placeholder="Quality, collection cadence, storage, and buyer notes" />
            </Field>
          </Step>

          <Step title="2. Logistics">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="County">
                <select className="input-base" defaultValue="Nairobi">
                  {counties.map((county) => (
                    <option key={county}>{county}</option>
                  ))}
                </select>
              </Field>
              <Field label="Specific location">
                <input className="input-base" placeholder="Industrial Area" />
              </Field>
              <Field label="Available from">
                <input className="input-base" type="date" />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {['Pickup available', 'Delivery negotiable', 'Recurring supply'].map((item) => (
                <label key={item} className="flex items-center gap-2 rounded-md border border-brand-mint bg-brand-foam px-3 py-2 text-sm text-brand-dark">
                  <input type="checkbox" className="accent-brand-light" />
                  {item}
                </label>
              ))}
            </div>
          </Step>

          <Step title="3. Price and contact">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Asking price">
                <input className="input-base" placeholder="KES 4/kg" />
              </Field>
              <Field label="Minimum order">
                <input className="input-base" placeholder="500 kg" />
              </Field>
              <Field label="Contact preference">
                <select className="input-base">
                  <option>In-app message</option>
                  <option>Phone call</option>
                  <option>Email</option>
                </select>
              </Field>
            </div>
          </Step>

          <Step title="4. Photos and review">
            <button type="button" className="flex min-h-28 items-center justify-center gap-2 rounded-md border border-dashed border-brand-leaf bg-brand-foam text-sm font-medium text-brand-light">
              <Camera size={18} />
              Upload waste photos
            </button>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button type="button" className="btn-secondary flex items-center justify-center gap-2">
                <Sparkles size={16} />
                Let AI improve listing
              </button>
              <button type="button" className="btn-accent flex items-center justify-center gap-2">
                <CheckCircle2 size={16} />
                Publish listing
              </button>
            </div>
          </Step>
        </form>
        <aside className="space-y-3">
          <HelpCard icon={Sparkles} title="AI pricing">
            SuperTaka can suggest price bands from type, quantity, location, and current buyer demand.
          </HelpCard>
          <HelpCard icon={MapPin} title="Better matches">
            Specific pickup location and availability improve distance ranking and collection planning.
          </HelpCard>
          <HelpCard icon={Truck} title="Fewer messages">
            Logistics and minimum order details reduce basic questions before a buyer contacts you.
          </HelpCard>
        </aside>
      </div>
    </section>
  )
}

function Step({ title, children }) {
  return (
    <section className="grid gap-3 border-b border-brand-pale pb-5 last:border-b-0 last:pb-0">
      <h2 className="text-sm font-semibold text-brand-darkest">{title}</h2>
      {children}
    </section>
  )
}

function Field({ label, children }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-brand-dark">
      {label}
      {children}
    </label>
  )
}

function HelpCard({ icon: Icon, title, children }) {
  return (
    <div className="rounded-md border border-brand-mint bg-white p-4">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-brand-darkest">
        <Icon size={16} className="text-brand-light" />
        {title}
      </div>
      <p className="text-xs leading-5 text-stone-600">{children}</p>
    </div>
  )
}
