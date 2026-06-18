import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getMyListings } from '../services/marketplaceApi'
import { useAuth } from '../context/AuthContext'
import ListingCard from '../components/sections/ListingCard'

export default function MyListingsPage() {
  const [listings, setListings] = useState([])
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      getMyListings().then((data) => {
        if (data.success) setListings(data.listings || [])
      })
    }
  }, [user])

  return (
    <PageShell title="My listings" eyebrow="Seller workspace" action="Post waste">
      <div className="grid gap-3">
        {listings.slice(0, 2).map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
        <Link to="/post" className="btn-accent inline-flex w-fit items-center gap-2">
          <Plus size={16} />
          Add another waste stream
        </Link>
      </div>
    </PageShell>
  )
}

function PageShell({ title, eyebrow, action, children }) {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-brand-accent mb-2">{eyebrow}</div>
          <h1 className="font-display text-3xl font-bold text-brand-darkest">{title}</h1>
        </div>
        <Link to="/post" className="hidden sm:inline-flex rounded-md border border-brand-leaf bg-brand-pale px-3 py-2 text-xs text-brand-dark hover:bg-white">
          {action}
        </Link>
      </div>
      {children}
    </section>
  )
}
