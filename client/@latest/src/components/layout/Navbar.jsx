import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, Plus, LogOut } from 'lucide-react'
import { SuperTakaNavLogo } from '../ui/SuperTakaLogo'
import { useAuth } from '../../context/AuthContext'

const NAV_LINKS = [
  { label: 'Marketplace', to: '/marketplace' },
  { label: 'My listings', to: '/my-listings' },
  { label: 'Impact', to: '/impact' },
  { label: 'Insights', to: '/insights' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : '??'

  return (
    <header className="bg-brand-dark border-b-2 border-brand-light sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">

        {/* Logo */}
        <Link to="/" className="flex-shrink-0">
          <SuperTakaNavLogo />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              className={`text-sm transition-colors duration-150 pb-0.5 ${
                pathname === to
                  ? 'text-white border-b border-brand-leaf font-medium'
                  : 'text-brand-mint hover:text-white'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => navigate('/post')}
            className="btn-accent flex items-center gap-1.5"
          >
            <Plus size={14} />
            Post waste
          </button>
          {user ? (
            <>
              <div
                className="w-8 h-8 rounded-full bg-brand-light border-2 border-brand-leaf flex items-center justify-center text-brand-mint text-xs font-medium"
                title={user.name}
              >
                {initials}
              </div>
              <button
                onClick={signOut}
                className="flex items-center gap-1 text-xs text-brand-mint hover:text-white transition-colors"
                title="Sign out"
              >
                <LogOut size={14} />
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login" className="text-sm text-brand-mint hover:text-white transition-colors">
              Sign in
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-brand-mint"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-brand-dark border-t border-brand-light px-4 pb-4">
          {NAV_LINKS.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              className="block py-2.5 text-sm text-brand-mint hover:text-white border-b border-brand-light/40 last:border-none"
              onClick={() => setMobileOpen(false)}
            >
              {label}
            </Link>
          ))}
          <div className="mt-3 flex flex-col gap-2">
            <button onClick={() => { navigate('/post'); setMobileOpen(false) }} className="btn-accent w-full">
              + Post waste
            </button>
            {user ? (
              <button
                onClick={() => { signOut(); setMobileOpen(false) }}
                className="btn-secondary flex items-center justify-center gap-2 w-full"
              >
                <LogOut size={14} />
                Sign out ({user.name})
              </button>
            ) : (
              <Link to="/login" className="btn-secondary text-center" onClick={() => setMobileOpen(false)}>
                Sign in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}