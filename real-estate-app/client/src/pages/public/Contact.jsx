import { useState } from 'react'
import { motion } from 'framer-motion'
import { Home, ChevronRight, MapPin, Phone, Mail, Clock, Send } from 'lucide-react'
import Navbar from '../../components/public/Navbar'
import Footer from '../../components/public/Footer'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

const contactInfo = [
  { icon: <MapPin size={20} />, label: 'Office Address', value: '123 Real Estate Blvd, New York, NY 10001' },
  { icon: <Phone size={20} />, label: 'Phone Number', value: '+1 (555) 123-4567' },
  { icon: <Mail size={20} />, label: 'Email Address', value: 'info@estatehub.com' },
  { icon: <Clock size={20} />, label: 'Working Hours', value: 'Mondayâ€“Friday: 9:00am â€“ 6:00pm' }
]

export default function Contact() {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.full_name || !form.email || !form.message) {
      toast.error('Please fill in all required fields')
      return
    }
    setLoading(true)
    try {
      await axios.post(`${API_URL}/api/contact`, form)
      toast.success('Message sent successfully! We will get back to you soon.')
      setForm({ full_name: '', email: '', phone: '', subject: '', message: '' })
    } catch {
      toast.error('Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Navbar />

      {/* Header */}
      <div
        className="pt-20 pb-20 hero-parallax relative"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1423946302672-3ceef8b3e5e6?w=1920&q=80')" }}
      >
        <div className="absolute inset-0 bg-navy/70" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white mb-3">Contact Us</h1>
          <div className="flex items-center gap-2 text-gray-300 text-sm">
            <Home size={14} /><span>Home</span><ChevronRight size={14} /><span className="text-primary">Contact</span>
          </div>
        </div>
      </div>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Form */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 sm:p-8">
              <h2 className="text-2xl font-extrabold text-navy mb-6">Send Us a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name *</label>
                    <input type="text" required value={form.full_name} onChange={e => set('full_name', e.target.value)}
                      className="input-field" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email *</label>
                    <input type="email" required value={form.email} onChange={e => set('email', e.target.value)}
                      className="input-field" placeholder="john@email.com" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
                    <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                      className="input-field" placeholder="+1 (555) 000-0000" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subject</label>
                    <input type="text" value={form.subject} onChange={e => set('subject', e.target.value)}
                      className="input-field" placeholder="Property Inquiry" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Message *</label>
                  <textarea required value={form.message} onChange={e => set('message', e.target.value)}
                    rows={6} className="input-field resize-none" placeholder="Tell us how we can help..." />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
                  {loading ? 'Sending...' : <><Send size={15} /> Send Message</>}
                </button>
              </form>
            </div>

            {/* Info */}
            <div>
              <h2 className="text-2xl font-extrabold text-navy mb-6">Get In Touch</h2>
              <p className="text-gray-500 mb-8 leading-relaxed">
                Have questions about a property or need guidance on buying, selling, or renting? Our team is here to help you every step of the way.
              </p>
              <div className="space-y-5 mb-8">
                {contactInfo.map((info, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-primary-light text-primary flex items-center justify-center flex-shrink-0">
                      {info.icon}
                    </div>
                    <div>
                      <p className="font-bold text-navy text-sm">{info.label}</p>
                      <p className="text-gray-500 text-sm">{info.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Map */}
              <div className="rounded-2xl overflow-hidden h-56 border border-gray-200">
                <iframe
                  title="Office Location"
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  src="https://maps.google.com/maps?q=New+York+City&output=embed"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </motion.div>
  )
}

