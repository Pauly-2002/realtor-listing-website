import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Home, Mail, Phone, User, CheckCircle } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'
const STORAGE_KEY = 'estatehub_lead_popup'
const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

export default function LeadCapturePopup() {
  const [visible, setVisible] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ full_name: '', email: '', phone: '' })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const { dismissedAt } = JSON.parse(stored)
        if (Date.now() - dismissedAt < COOLDOWN_MS) return
      }
    } catch {
      // ignore bad localStorage
    }

    const timer = setTimeout(() => setVisible(true), 5000)
    return () => clearTimeout(timer)
  }, [])

  const dismiss = () => {
    setVisible(false)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ dismissedAt: Date.now() }))
    } catch {}
  }

  const validate = () => {
    const errs = {}
    if (!form.full_name.trim()) errs.full_name = 'Name is required'
    if (!form.email.trim()) errs.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      await axios.post(`${API_URL}/api/contact`, {
        ...form,
        source: 'lead',
        message: 'Lead captured via website popup'
      })
      setSubmitted(true)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ dismissedAt: Date.now(), submitted: true }))
      } catch {}
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  return (
    <AnimatePresence>
      {visible && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={dismiss}
          />

          {/* Card */}
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: 'spring', damping: 22, stiffness: 280 }}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden z-10"
          >
            {/* Header banner */}
            <div className="bg-navy px-6 pt-8 pb-12 text-white text-center relative">
              <button
                onClick={dismiss}
                aria-label="Close"
                className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/25 transition-colors"
              >
                <X size={16} />
              </button>

              <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-primary/20 mb-4">
                <Home size={26} className="text-primary" />
              </div>
              <h2 className="text-xl font-extrabold mb-2 leading-tight">
                Find Your Dream Home
              </h2>
              <p className="text-white/65 text-sm leading-relaxed max-w-xs mx-auto">
                Drop your details and we'll send you exclusive listings tailored to what you're looking for.
              </p>
            </div>

            {/* Form card — floats over banner */}
            <div className="px-5 pb-6 -mt-7">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-2xl shadow-xl border border-gray-100 p-7 text-center"
                >
                  <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-green-50 mb-4">
                    <CheckCircle size={28} className="text-green-500" />
                  </div>
                  <h3 className="font-extrabold text-navy text-lg mb-1">You're all set!</h3>
                  <p className="text-gray-500 text-sm mb-5">
                    Our team will reach out with properties that match your interests.
                  </p>
                  <button
                    onClick={dismiss}
                    className="w-full py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-sm transition-colors"
                  >
                    Browse Listings
                  </button>
                </motion.div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="bg-white rounded-2xl shadow-xl border border-gray-100 p-5 space-y-3"
                >
                  {/* Name */}
                  <div>
                    <div className="relative">
                      <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Your full name"
                        value={form.full_name}
                        onChange={handleChange('full_name')}
                        className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm font-medium outline-none transition-colors placeholder:text-gray-400 ${
                          errors.full_name
                            ? 'border-red-400 bg-red-50 focus:border-red-400'
                            : 'border-gray-200 bg-gray-50 focus:border-primary focus:bg-white'
                        }`}
                      />
                    </div>
                    {errors.full_name && (
                      <p className="text-red-500 text-xs mt-1 ml-1">{errors.full_name}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      <input
                        type="email"
                        placeholder="Your email address"
                        value={form.email}
                        onChange={handleChange('email')}
                        className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm font-medium outline-none transition-colors placeholder:text-gray-400 ${
                          errors.email
                            ? 'border-red-400 bg-red-50 focus:border-red-400'
                            : 'border-gray-200 bg-gray-50 focus:border-primary focus:bg-white'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1 ml-1">{errors.email}</p>
                    )}
                  </div>

                  {/* Phone */}
                  <div className="relative">
                    <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    <input
                      type="tel"
                      placeholder="Phone number (optional)"
                      value={form.phone}
                      onChange={handleChange('phone')}
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:border-primary focus:bg-white text-sm font-medium outline-none transition-colors placeholder:text-gray-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-1"
                  >
                    {loading ? 'Submitting...' : 'Get Free Property Alerts'}
                  </button>

                  <p className="text-center text-xs text-gray-400 pt-1">
                    No spam ever. Unsubscribe anytime.
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
