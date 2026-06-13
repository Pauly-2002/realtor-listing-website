import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  MapPin, Bed, Bath, Maximize2, Home, ChevronRight, CheckCircle,
  Share2, Copy, MessageCircle, Send, Phone, Mail, X
} from 'lucide-react'
import Navbar from '../../components/public/Navbar'
import Footer from '../../components/public/Footer'
import ListingCard from '../../components/public/ListingCard'
import AgentCard from '../../components/public/AgentCard'
import Badge from '../../components/ui/Badge'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { useListings } from '../../hooks/useListings'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

const formatPrice = (price, type) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price) +
  (type === 'rent' ? '/mo' : '')

const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

export default function ListingDetail() {
  const { id } = useParams()
  const { listing, loading, fetchListing } = useListings()
  const [similar, setSimilar] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [lightboxIdx, setLightboxIdx] = useState(null)
  const [contactForm, setContactForm] = useState({ full_name: '', email: '', message: '' })
  const [contactLoading, setContactLoading] = useState(false)

  useEffect(() => {
    fetchListing(id)
    window.scrollTo(0, 0)
  }, [id])

  useEffect(() => {
    if (listing) {
      axios.get(`${API_URL}/api/listings`, {
        params: { city: listing.city, limit: 3, status: 'available' }
      }).then(({ data }) => {
        setSimilar(data.listings?.filter(l => l.id !== listing.id).slice(0, 3) || [])
      }).catch(() => {})
    }
  }, [listing])

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copied to clipboard!')
  }

  const handleContact = async (e) => {
    e.preventDefault()
    if (!contactForm.full_name || !contactForm.email || !contactForm.message) {
      toast.error('Please fill in all fields')
      return
    }
    setContactLoading(true)
    try {
      await axios.post(`${API_URL}/api/contact`, {
        ...contactForm,
        subject: `Inquiry about: ${listing.title}`,
        listing_id: listing.id
      })
      toast.success('Message sent to agent!')
      setContactForm({ full_name: '', email: '', message: '' })
    } catch {
      toast.error('Failed to send message')
    } finally {
      setContactLoading(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <LoadingSpinner size="xl" />
    </div>
  )

  if (!listing) return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-navy mb-2">Listing Not Found</h2>
          <Link to="/listings" className="btn-primary">Back to Listings</Link>
        </div>
      </div>
      <Footer />
    </div>
  )

  const images = listing.images?.length ? listing.images : ['https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80']

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Navbar />

      {/* Breadcrumb */}
      <div className="pt-20 bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="flex items-center gap-1 hover:text-primary"><Home size={14} /> Home</Link>
            <ChevronRight size={14} />
            <Link to="/listings" className="hover:text-primary">Listings</Link>
            <ChevronRight size={14} />
            <span className="text-navy font-semibold line-clamp-1">{listing.title}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Gallery */}
        <div className="flex gap-3 h-80 md:h-[420px] mb-8 rounded-2xl overflow-hidden">
          <div className="flex-1 relative cursor-pointer" onClick={() => setLightboxIdx(0)}>
            <img src={images[0]} alt="Main" className="w-full h-full object-cover hover:brightness-90 transition-all" />
            {images.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightboxIdx(0) }}
                className="absolute bottom-4 right-4 bg-white/90 backdrop-blur text-navy text-xs font-bold px-3 py-1.5 rounded-full shadow"
              >
                View All {images.length} Photos
              </button>
            )}
          </div>
          {images.length > 1 && (
            <div className="hidden md:grid grid-cols-1 grid-rows-2 gap-3 w-72 flex-shrink-0">
              {images.slice(1, 5).map((img, i) => (
                <div key={i} className="relative cursor-pointer overflow-hidden rounded-none" onClick={() => setLightboxIdx(i + 1)}>
                  <img src={img} alt={`View ${i + 2}`} className="w-full h-full object-cover hover:brightness-90 transition-all" />
                  {i === 3 && images.length > 5 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-lg">
                      +{images.length - 5}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge variant={listing.listing_type === 'sale' ? 'sale' : 'rent'}>
                {listing.listing_type === 'sale' ? 'For Sale' : 'For Rent'}
              </Badge>
              <Badge variant={listing.status}>{listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}</Badge>
              <Badge variant="default">{listing.property_type?.charAt(0).toUpperCase() + listing.property_type?.slice(1)}</Badge>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy mb-2">{listing.title}</h1>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-primary mb-3">{formatPrice(listing.price, listing.listing_type)}</h2>

            <div className="flex items-center gap-2 text-gray-500 text-sm mb-6">
              <MapPin size={16} className="text-primary" />
              <span>{listing.address ? `${listing.address}, ` : ''}{listing.city}, {listing.state}</span>
            </div>

            {/* Key stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-gray-50 rounded-2xl mb-8">
              {listing.bedrooms > 0 && (
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1.5 text-primary mb-1"><Bed size={18} /></div>
                  <p className="font-bold text-navy text-lg">{listing.bedrooms}</p>
                  <p className="text-gray-500 text-xs">Bedrooms</p>
                </div>
              )}
              {listing.bathrooms > 0 && (
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1.5 text-primary mb-1"><Bath size={18} /></div>
                  <p className="font-bold text-navy text-lg">{listing.bathrooms}</p>
                  <p className="text-gray-500 text-xs">Bathrooms</p>
                </div>
              )}
              {listing.size_sqft > 0 && (
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1.5 text-primary mb-1"><Maximize2 size={18} /></div>
                  <p className="font-bold text-navy text-lg">{listing.size_sqft?.toLocaleString()}</p>
                  <p className="text-gray-500 text-xs">Sq Ft</p>
                </div>
              )}
              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5 text-primary mb-1"><Home size={18} /></div>
                <p className="font-bold text-navy text-sm capitalize">{listing.property_type}</p>
                <p className="text-gray-500 text-xs">Type</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-6">
              {['overview', 'features', 'location'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-3 text-sm font-bold capitalize transition-colors border-b-2 -mb-px ${
                    activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-navy'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <div>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{listing.description}</p>
                <p className="text-gray-400 text-sm mt-4">Listed on {formatDate(listing.created_at)}</p>
              </div>
            )}

            {activeTab === 'features' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {listing.features?.map(f => (
                  <div key={f} className="flex items-center gap-2.5 p-3 bg-gray-50 rounded-xl text-sm font-semibold text-gray-700">
                    <CheckCircle size={16} className="text-primary flex-shrink-0" /> {f}
                  </div>
                ))}
                {(!listing.features || listing.features.length === 0) && (
                  <p className="text-gray-400 text-sm col-span-3">No features listed.</p>
                )}
              </div>
            )}

            {activeTab === 'location' && (
              <div className="rounded-2xl overflow-hidden h-52 sm:h-64">
                <iframe
                  title="Property Location"
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(`${listing.address || ''} ${listing.city} ${listing.state}`)}&output=embed`}
                  allowFullScreen
                />
              </div>
            )}

            {/* Similar */}
            {similar.length > 0 && (
              <div className="mt-12">
                <h3 className="text-xl font-bold text-navy mb-5">Similar Properties</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {similar.map(l => <ListingCard key={l.id} listing={l} />)}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {/* Agent Card */}
            {listing.agent && (
              <div>
                <h3 className="font-bold text-navy mb-3">Listed By</h3>
                <AgentCard agent={listing.agent} />
              </div>
            )}

            {/* Contact Form */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5">
              <h3 className="font-bold text-navy mb-4">Send A Message</h3>
              <form onSubmit={handleContact} className="space-y-3">
                <input type="text" placeholder="Your Name *" required value={contactForm.full_name}
                  onChange={e => setContactForm(p => ({ ...p, full_name: e.target.value }))} className="input-field text-sm py-2.5" />
                <input type="email" placeholder="Your Email *" required value={contactForm.email}
                  onChange={e => setContactForm(p => ({ ...p, email: e.target.value }))} className="input-field text-sm py-2.5" />
                <textarea placeholder="Your message..." required value={contactForm.message} rows={4}
                  onChange={e => setContactForm(p => ({ ...p, message: e.target.value }))} className="input-field text-sm py-2.5 resize-none" />
                <button type="submit" disabled={contactLoading} className="btn-primary w-full justify-center text-sm">
                  {contactLoading ? 'Sending...' : <><Send size={14} /> Send Message</>}
                </button>
              </form>
            </div>

            {/* Share */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5">
              <h3 className="font-bold text-navy mb-3">Share This Property</h3>
              <button onClick={handleShare} className="flex items-center gap-2 w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:border-primary hover:text-primary transition-colors">
                <Copy size={15} /> Copy Link
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setLightboxIdx(null)}>
          <button className="absolute top-4 right-4 text-white/70 hover:text-white p-2"><X size={28} /></button>
          <img
            src={images[lightboxIdx]}
            alt="Full view"
            className="max-h-full max-w-full rounded-xl"
            onClick={e => e.stopPropagation()}
          />
          <div className="absolute bottom-4 flex gap-2">
            {images.map((_, i) => (
              <button key={i} onClick={e => { e.stopPropagation(); setLightboxIdx(i) }}
                className={`w-2 h-2 rounded-full transition-colors ${i === lightboxIdx ? 'bg-primary' : 'bg-white/40'}`} />
            ))}
          </div>
        </div>
      )}

      <Footer />
    </motion.div>
  )
}

