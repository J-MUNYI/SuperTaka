import { Heart, Instagram, Mail, MapPin, Phone, Twitter } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SuperTakaNavLogo } from '../ui/SuperTakaLogo'

const footerLinks = {
  Platform: [
    ['Marketplace', '/marketplace'],
    ['List waste', '/post'],
    ['My listings', '/my-listings'],
  ],
  Intelligence: [
    ['Impact', '/impact'],
    ['Insights', '/insights'],
    ['Support', '/marketplace'],
  ],
}

const contactInfo = [
  { icon: Mail, text: 'hello@supertaka.co.ke' },
  { icon: Phone, text: '+254 700 000 000' },
  { icon: MapPin, text: 'Nairobi, Kenya' },
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-10 w-full rounded-t-xl bg-brand-dark px-4 pt-12 pb-5 text-brand-pale sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <Link to="/marketplace" className="inline-flex items-center gap-3">
              <SuperTakaNavLogo />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-6 text-brand-mint">
              AI-powered circular marketplace for waste generators, buyers, recyclers, and processors across Kenya.
            </p>
            <div className="mt-6 flex gap-4">
              <a href="https://instagram.com/mvpblocks" className="text-brand-mint transition hover:text-white" aria-label="Instagram">
                <Instagram size={20} />
              </a>
              <a href="https://twitter.com/mvpblocks" className="text-brand-mint transition hover:text-white" aria-label="Twitter">
                <Twitter size={20} />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {Object.entries(footerLinks).map(([title, links]) => (
              <div key={title}>
                <h2 className="text-sm font-semibold text-white">{title}</h2>
                <ul className="mt-4 space-y-3 text-sm">
                  {links.map(([label, href]) => (
                    <li key={label}>
                      <Link to={href} className="text-brand-mint transition hover:text-white">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {contactInfo.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2 text-brand-mint">
                  <Icon size={16} className="mt-0.5 shrink-0 text-brand-leaf" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-brand-light pt-5 text-xs text-brand-mint sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} SuperTaka. All rights reserved.</p>
          <p className="inline-flex items-center gap-1">
            A Muny1verse creation <Heart size={13} className="fill-white text-white" />
          </p>
        </div>
      </div>
    </footer>
  )
}
