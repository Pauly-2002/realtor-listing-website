import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Star, ArrowRight, CheckCircle, Home as HomeIcon, Shield, DollarSign, Headphones, ChevronRight, Send, Newspaper } from 'lucide-react'
import Navbar from '../../components/public/Navbar'
import Footer from '../../components/public/Footer'
import SearchBar from '../../components/public/SearchBar'
import ListingCard from '../../components/public/ListingCard'
import TeamCard from '../../components/public/TeamCard'
import StatsCounter from '../../components/public/StatsCounter'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { useListings } from '../../hooks/useListings'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

const popularCities = [
  { name: 'New York', count: '320+', img: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=600&q=80' },
  { name: 'Los Angeles', count: '210+', img: 'https://images.unsplash.com/photo-1580655653885-65763b2597d0?w=600&q=80' },
  { name: 'Miami', count: '180+', img: 'https://images.unsplash.com/photo-1533106497176-45ae19e68ba2?w=600&q=80' },
  { name: 'Chicago', count: '150+', img: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=600&q=80' }
]

const whyUs = [
  { icon: <HomeIcon size={28} />, title: 'Wide Range of Properties', desc: 'From studios to luxury villas â€” find the perfect match for your lifestyle and budget.' },
  { icon: <Shield size={28} />, title: 'Trusted by Thousands', desc: 'Over 3,800 satisfied clients trust us to find their dream home every year.' },
  { icon: <DollarSign size={28} />, title: 'Financing Made Easy', desc: 'Get connected with top lenders and explore flexible mortgage options tailored to you.' },
  { icon: <Headphones size={28} />, title: 'We Are Here Near You', desc: '24/7 dedicated support from our team of expert agents across all major cities.' }
]

const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.4 } },
  exit: { opacity: 0, transition: { duration: 0.2 } }
}

export default function Home() {
  const { listings: featured, loading: featuredLoading, fetchListings } = useListings()
  const { listings: forSale, loading: saleLoading, fetchListings: fetchSale } = useListings()
  const { listings: forRent, loading: rentLoading, fetchListings: fetchRent } = useListings()
  const [team, setTeam] = useState([])
  const [featuredPosts, setFeaturedPosts] = useState([])
  const [contactForm, setContactForm] = useState({ full_name: '', email: '', phone: '', message: '' })
  const [contactLoading, setContactLoading] = useState(false)

  useEffect(() => {
    fetchListings({ limit: 6, sort: 'created_at' })
    fetchSale({ listing_type: 'sale', limit: 6, status: 'available' })
    fetchRent({ listing_type: 'rent', limit: 6, status: 'available' })
    axios.get(`${API_URL}/api/team`).then(({ data }) => setTeam(data.slice(0, 6))).catch(() => {})
    axios.get(`${API_URL}/api/blogs`).then(({ data }) => {
      const posts = Array.isArray(data) ? data : []
      setFeaturedPosts(posts.filter((post) => post.featured).slice(0, 3))
    }).catch(() => setFeaturedPosts([]))
  }, [])

  const handleContact = async (e) => {
    e.preventDefault()
    if (!contactForm.full_name || !contactForm.email || !contactForm.message) {
      toast.error('Please fill in all required fields')
      return
    }
    setContactLoading(true)
    try {
      await axios.post(`${API_URL}/api/contact`, { ...contactForm, subject: 'General Inquiry' })
      toast.success('Message sent successfully!')
      setContactForm({ full_name: '', email: '', phone: '', message: '' })
    } catch {
      toast.error('Failed to send message. Please try again.')
    } finally {
      setContactLoading(false)
    }
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <Navbar />

      {/* Hero */}
      <section
        className="relative min-h-screen flex items-center justify-center hero-parallax"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1920&q=80')" }}
      >
        <div className="absolute inset-0 bg-navy/65" />
        <div className="relative z-10 w-full max-w-4xl mx-auto px-4 py-20 text-center">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-4 leading-tight">
              Find Your <span className="text-primary">Dream Home</span>
            </h1>
            <p className="text-gray-200 text-lg md:text-xl mb-10 max-w-xl mx-auto">
              We have thousands of properties waiting for you â€” buy, rent, or invest with confidence.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <SearchBar />
          </motion.div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 animate-bounce">
          <ChevronRight size={24} className="rotate-90" />
        </div>
      </section>

      {/* Featured Listings */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Featured Properties</h2>
            <div className="w-16 h-1 bg-primary rounded-full mx-auto mt-3 mb-3" />
            <p className="section-subtitle">Hand-picked properties for you</p>
          </div>
          {featuredLoading ? (
            <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.slice(0, 6).map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          )}
          <div className="text-center mt-10">
            <Link to="/listings" className="btn-outline">
              View All Properties <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Why Choose EstateHub?</h2>
            <div className="w-16 h-1 bg-primary rounded-full mx-auto mt-3 mb-3" />
            <p className="section-subtitle">We make buying and renting property simple and stress-free</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyUs.map((item, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -6 }}
                className="bg-gray-50 rounded-2xl p-6 text-center group hover:bg-white hover:shadow-xl transition-all duration-300 border border-transparent hover:border-primary/10"
              >
                <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary-light text-primary mb-4 group-hover:scale-110 transition-transform duration-300">
                  {item.icon}
                </div>
                <h3 className="font-bold text-navy text-base mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* For Sale */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="section-title">Properties For Sale</h2>
              <div className="w-16 h-1 bg-primary rounded-full mt-2" />
            </div>
            <Link to="/listings?listing_type=sale" className="text-primary font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all">
              View All <ArrowRight size={15} />
            </Link>
          </div>
          {saleLoading ? (
            <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
          ) : (
            <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-hide">
              {forSale.map(l => (
                <div key={l.id} className="w-64 sm:w-72 flex-shrink-0">
                  <ListingCard listing={l} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* For Rent */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="section-title">Properties For Rent</h2>
              <div className="w-16 h-1 bg-primary rounded-full mt-2" />
            </div>
            <Link to="/listings?listing_type=rent" className="text-primary font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all">
              View All <ArrowRight size={15} />
            </Link>
          </div>
          {rentLoading ? (
            <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
          ) : (
            <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-hide">
              {forRent.map(l => (
                <div key={l.id} className="w-64 sm:w-72 flex-shrink-0">
                  <ListingCard listing={l} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Blog Preview */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="section-title">Latest Insights</h2>
              <div className="w-16 h-1 bg-primary rounded-full mt-2" />
            </div>
            <Link to="/blog" className="text-primary font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all">
              View All Posts <ArrowRight size={15} />
            </Link>
          </div>
          {featuredPosts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center text-gray-500">
              Blog posts will appear here once published.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredPosts.map((post) => (
                <Link key={post.id} to={`/blog/${post.slug}`}>
                  <motion.article whileHover={{ y: -4 }} className="rounded-2xl border border-gray-200 bg-gray-50 p-6 h-full shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-center gap-2 text-sm text-primary font-semibold">
                      <Newspaper size={15} />
                      <span>EstateHub Blog</span>
                    </div>
                    <h3 className="mt-4 text-xl font-extrabold text-navy">{post.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-gray-600">{post.excerpt}</p>
                    <div className="mt-6 text-sm font-semibold text-primary">Read article →</div>
                  </motion.article>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-navy">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StatsCounter dark />
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="section-title mb-2">Get In Touch</h2>
              <div className="w-16 h-1 bg-primary rounded-full mb-6" />
              <form onSubmit={handleContact} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name *</label>
                    <input type="text" required value={contactForm.full_name}
                      onChange={e => setContactForm(p => ({ ...p, full_name: e.target.value }))}
                      className="input-field" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email *</label>
                    <input type="email" required value={contactForm.email}
                      onChange={e => setContactForm(p => ({ ...p, email: e.target.value }))}
                      className="input-field" placeholder="john@email.com" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
                  <input type="tel" value={contactForm.phone}
                    onChange={e => setContactForm(p => ({ ...p, phone: e.target.value }))}
                    className="input-field" placeholder="+1 (555) 000-0000" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Message *</label>
                  <textarea required value={contactForm.message}
                    onChange={e => setContactForm(p => ({ ...p, message: e.target.value }))}
                    rows={5} className="input-field resize-none" placeholder="How can we help you?" />
                </div>
                <button type="submit" disabled={contactLoading} className="btn-primary w-full justify-center">
                  {contactLoading ? 'Sending...' : <><Send size={15} /> Send Message</>}
                </button>
              </form>
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-navy text-xl mb-6">Contact Information</h3>
                {[
                  { label: 'Our Office', value: '123 Real Estate Blvd, New York, NY 10001' },
                  { label: 'Phone', value: '+1 (555) 123-4567' },
                  { label: 'Email', value: 'info@estatehub.com' },
                  { label: 'Working Hours', value: 'Mondayâ€“Friday: 9am â€“ 6pm' }
                ].map(item => (
                  <div key={item.label} className="flex gap-4 mb-4">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-navy text-sm">{item.label}</p>
                      <p className="text-gray-500 text-sm">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-primary-light rounded-2xl p-6">
                <h4 className="font-bold text-navy mb-2">Ready to find your dream home?</h4>
                <p className="text-gray-500 text-sm mb-4">Browse thousands of properties and connect with our expert agents today.</p>
                <Link to="/listings" className="btn-primary text-sm">Browse Listings</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Meet Our Agents */}
      {team.length > 0 && (
        <section className="py-20 bg-navy">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-extrabold text-white mb-2">Meet Our Agents</h2>
              <div className="w-16 h-1 bg-primary rounded-full mx-auto mt-3 mb-3" />
              <p className="text-gray-400">Our expert team is here to guide you every step of the way</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {team.map(m => <TeamCard key={m.id} member={m} dark />)}
            </div>
            <div className="text-center mt-10">
              <Link to="/team" className="btn-outline border-white text-white hover:bg-white hover:text-navy">
                Meet The Full Team <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Popular Cities */}
      <section
        className="py-24 relative hero-parallax"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1920&q=80')" }}
      >
        <div className="absolute inset-0 bg-navy/75" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-white mb-2">Popular Locations</h2>
            <div className="w-16 h-1 bg-primary rounded-full mx-auto mt-3 mb-3" />
            <p className="text-gray-300">Explore properties in the most sought-after cities</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {popularCities.map(city => (
              <Link key={city.name} to={`/listings?city=${city.name}`}>
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  className="relative h-56 rounded-2xl overflow-hidden group cursor-pointer"
                >
                  <img src={city.img} alt={city.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-5">
                    <div className="flex items-center gap-1 text-yellow-400 mb-1">
                      {[...Array(5)].map((_, i) => <Star key={i} size={12} fill="currentColor" />)}
                    </div>
                    <h3 className="text-white font-bold text-xl">{city.name}</h3>
                    <div className="flex items-center gap-1 text-gray-300 text-sm mt-0.5">
                      <MapPin size={13} />
                      <span>{city.count} properties</span>
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </motion.div>
  )
}

