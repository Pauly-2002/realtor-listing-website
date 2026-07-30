import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronDown, User, LayoutDashboard, ListPlus, List, Users, LogOut, Home, Plus, Newspaper } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setDropdownOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out successfully')
    navigate('/')
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/listings', label: 'Listings' },
    { to: '/about', label: 'About' },
    { to: '/blog', label: 'Blog' },
    { to: '/team', label: 'Team' },
    { to: '/contact', label: 'Contact' }
  ]

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0].toUpperCase() || 'U'

  const isHomePage = location.pathname === '/'
  const navBg = scrolled || !isHomePage ? 'bg-white shadow-md' : 'bg-transparent'
  const textColor = scrolled || !isHomePage ? 'text-navy' : 'text-white'
  const logoColor = scrolled || !isHomePage ? 'text-navy' : 'text-white'

  return (
    <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${navBg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className={`text-2xl font-extrabold ${logoColor} transition-colors`}>
            Estate<span className="text-primary">Hub</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `font-semibold text-sm transition-colors hover:text-primary ${textColor} ${isActive ? 'text-primary' : ''}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Desktop Right */}
          <div className="hidden lg:flex items-center gap-3">
            {!user ? (
              <>
                <Link
                  to="/admin/login"
                  className={`font-semibold text-sm ${textColor} hover:text-primary transition-colors`}
                >
                  Sign In
                </Link>
                <Link
                  to="/admin/listings/new"
                  className="btn-primary text-sm py-2 px-4"
                >
                  <Plus size={16} /> Add Listing
                </Link>
              </>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className={`flex items-center gap-2 font-semibold text-sm ${textColor} hover:text-primary transition-colors`}
                >
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt={profile.full_name} className="h-9 w-9 rounded-full object-cover border-2 border-primary" />
                  ) : (
                    <div className="h-9 w-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm">
                      {initials}
                    </div>
                  )}
                  <span>{profile?.full_name?.split(' ')[0] || 'Account'}</span>
                  <ChevronDown size={16} className={`transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                        <p className="text-xs text-gray-500">Signed in as</p>
                        <p className="font-bold text-navy text-sm truncate">{profile?.full_name || user?.email}</p>
                      </div>
                      {[
                        { to: '/admin/profile', icon: <User size={15} />, label: 'Edit Profile' },
                        { to: '/admin/listings/new', icon: <ListPlus size={15} />, label: 'Add Property' },
                        { to: '/admin/listings', icon: <List size={15} />, label: 'My Listings' },
                        { to: '/admin/dashboard', icon: <LayoutDashboard size={15} />, label: 'Dashboard' },
                        ...(profile?.role === 'admin' ? [{ to: '/admin/team', icon: <Users size={15} />, label: 'Manage Team' }] : [])
                      ].map(item => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-light hover:text-primary transition-colors"
                        >
                          {item.icon} {item.label}
                        </Link>
                      ))}
                      <div className="border-t border-gray-100">
                        <button
                          onClick={handleSignOut}
                          className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <LogOut size={15} /> Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Mobile Toggle */}
          <button
            className={`lg:hidden p-2 rounded-lg ${textColor}`}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t border-gray-100 shadow-lg overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-2">
              {navLinks.map(link => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `px-3 py-2.5 font-semibold rounded-lg transition-colors ${isActive ? 'bg-primary-light text-primary' : 'text-navy hover:bg-gray-50'}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="border-t border-gray-100 pt-3 mt-2">
                {!user ? (
                  <div className="flex flex-col gap-2">
                    <Link to="/admin/login" className="px-3 py-2.5 font-semibold text-navy hover:bg-gray-50 rounded-lg">Sign In</Link>
                    <Link to="/admin/listings/new" className="btn-primary justify-center">Add Listing</Link>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-3 px-3 py-2 mb-1">
                      <div className="h-9 w-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm">{initials}</div>
                      <span className="font-bold text-navy">{profile?.full_name}</span>
                    </div>
                    {[
                      { to: '/admin/dashboard', label: 'Dashboard' },
                      { to: '/admin/listings', label: 'My Listings' },
                      { to: '/admin/listings/new', label: 'Add Property' },
                      { to: '/admin/profile', label: 'Profile' },
                      ...(profile?.role === 'admin' ? [{ to: '/admin/team', label: 'Manage Team' }] : [])
                    ].map(item => (
                      <Link key={item.to} to={item.to} className="px-3 py-2.5 font-semibold text-gray-700 hover:bg-gray-50 rounded-lg">
                        {item.label}
                      </Link>
                    ))}
                    <button onClick={handleSignOut} className="px-3 py-2.5 font-semibold text-red-500 hover:bg-red-50 rounded-lg text-left mt-1">
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
