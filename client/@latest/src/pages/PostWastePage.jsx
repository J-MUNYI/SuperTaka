export default function PostWastePage() {
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-brand-accent mb-2">Create listing</div>
        <h1 className="font-display text-3xl font-bold text-brand-darkest">Post waste</h1>
      </div>
      <form className="card-base rounded-lg grid gap-4">
        <label className="grid gap-2 text-sm font-medium text-brand-dark">
          Waste title
          <input className="input-base" placeholder="Sugarcane bagasse" />
        </label>
        <label className="grid gap-2 text-sm font-medium text-brand-dark">
          Quantity
          <input className="input-base" placeholder="2,000 kg" />
        </label>
        <label className="grid gap-2 text-sm font-medium text-brand-dark">
          Description
          <textarea className="input-base min-h-28 resize-y" placeholder="Quality, collection cadence, storage, and buyer notes" />
        </label>
        <button type="button" className="btn-accent w-fit">Publish listing</button>
      </form>
    </section>
  )
}
