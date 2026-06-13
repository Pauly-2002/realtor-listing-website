import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail, Clock, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <Link to="/" className="text-2xl font-extrabold mb-4 block">
              Estate<span className="text-primary">Hub</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-5">
              Your trusted partner in finding the perfect property. We make real estate simple, transparent, and accessible for everyone.
            </p>
            <div className="flex gap-3">
              {[
                { icon: <Facebook size={16} />, href: '#' },
                { icon: <Twitter size={16} />, href: '#' },
                { icon: <Instagram size={16} />, href: '#' },
                { icon: <Linkedin size={16} />, href: '#' }
              ].map((s, i) => (
                <a
                  key={i}
                  href={s.href}
                  className="h-9 w-9 rounded-full bg-white/10 hover:bg-primary flex items-center justify-center transition-colors"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-white text-base mb-5">Quick Links</h4>
            <ul className="space-y-3">
              {[
                { to: '/', label: 'Home' },
                { to: '/listings', label: 'All Properties' },
                { to: '/about', label: 'About Us' },
                { to: '/team', label: 'Our Team' },
                { to: '/contact', label: 'Contact' }
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-gray-400 hover:text-primary text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Property Types */}
          <div>
            <h4 className="font-bold text-white text-base mb-5">Property Types</h4>
            <ul className="space-y-3">
              {['Houses For Sale', 'Apartments For Rent', 'Commercial Spaces', 'Land & Plots', 'Luxury Homes', 'New Developments'].map(item => (
                <li key={item}>
                  <Link to="/listings" className="text-gray-400 hover:text-primary text-sm transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-white text-base mb-5">Contact Us</h4>
            <ul className="space-y-4">
              {[
                { icon: <MapPin size={16} />, text: '123 Real Estate Blvd, New York, NY 10001' },
                { icon: <Phone size={16} />, text: '+1 (555) 123-4567' },
                { icon: <Mail size={16} />, text: 'info@estatehub.com' },
                { icon: <Clock size={16} />, text: 'Mon–Fri: 9am – 6pm' }
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-400 text-sm">
                  <span className="text-primary mt-0.5 flex-shrink-0">{item.icon}</span>
                  {item.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-gray-500 text-sm text-center sm:text-left">© {new Date().getFullYear()} EstateHub. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-5">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(item => (
              <a key={item} href="#" className="text-gray-500 hover:text-primary text-sm transition-colors">{item}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
