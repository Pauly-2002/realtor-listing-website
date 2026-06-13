import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, ChevronRight, Target, Eye, Heart, Award } from 'lucide-react'
import Navbar from '../../components/public/Navbar'
import Footer from '../../components/public/Footer'
import StatsCounter from '../../components/public/StatsCounter'

const values = [
  { icon: <Target size={28} />, title: 'Our Mission', desc: 'To simplify real estate by connecting people with their perfect properties through transparency, technology, and trust.' },
  { icon: <Eye size={28} />, title: 'Our Vision', desc: 'To be the most trusted real estate platform that empowers buyers, sellers, and renters with the information they need.' },
  { icon: <Heart size={28} />, title: 'Our Values', desc: 'Integrity, client-first approach, innovation, and community. We believe everyone deserves a place to call home.' },
  { icon: <Award size={28} />, title: 'Our Promise', desc: 'Expert guidance, transparent pricing, and dedicated support from the first search to the final key handover.' }
]

export default function About() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Navbar />

      {/* Hero */}
      <div
        className="pt-20 pb-20 hero-parallax relative"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1920&q=80')" }}
      >
        <div className="absolute inset-0 bg-navy/70" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white mb-3">About EstateHub</h1>
          <div className="flex items-center gap-2 text-gray-300 text-sm">
            <Home size={14} /><span>Home</span><ChevronRight size={14} /><span className="text-primary">About Us</span>
          </div>
        </div>
      </div>

      {/* Our Story */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Our Story</p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-navy mb-5 leading-tight">
                15 Years of Making <span className="text-gradient">Dream Homes</span> a Reality
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Founded in 2009, EstateHub began with a simple belief: finding your dream home should be an exciting journey, not a stressful ordeal. What started as a small local agency has grown into one of the most trusted real estate platforms in the country.
              </p>
              <p className="text-gray-600 leading-relaxed mb-6">
                Our team of experienced agents has helped over 3,800 families find their perfect home. We combine cutting-edge technology with personal service to deliver an unmatched real estate experience.
              </p>
              <Link to="/team" className="btn-primary">Meet Our Team</Link>
            </div>
            <div className="relative mt-8 lg:mt-0">
              <img
                src="https://images.unsplash.com/photo-1560520653-9e0e4c89eb11?w=700&q=80"
                alt="About EstateHub"
                className="rounded-2xl shadow-2xl w-full object-cover h-64 sm:h-80 lg:h-96"
              />
              <div className="absolute -bottom-4 -left-4 sm:-bottom-6 sm:-left-6 bg-primary text-white p-4 sm:p-6 rounded-2xl shadow-xl">
                <p className="text-3xl sm:text-4xl font-extrabold">15+</p>
                <p className="text-xs sm:text-sm font-semibold opacity-90">Years of Excellence</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Our Mission & Values</h2>
            <div className="w-16 h-1 bg-primary rounded-full mx-auto mt-3" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="inline-flex items-center justify-center h-14 w-14 bg-primary-light text-primary rounded-xl mb-4">
                  {v.icon}
                </div>
                <h3 className="font-bold text-navy text-base mb-2">{v.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us — alternating rows */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {[
            {
              title: 'Expert Local Knowledge', img: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=700&q=80',
              desc: 'Our agents live and breathe the neighborhoods they serve. From school districts to commute times, we know the details that matter most to you.',
              reversed: false
            },
            {
              title: 'Technology-Driven Approach', img: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=700&q=80',
              desc: 'We leverage cutting-edge tools and data analytics to give you the most accurate market insights, helping you make informed decisions with confidence.',
              reversed: true
            }
          ].map((item, i) => (
            <div key={i} className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${item.reversed ? 'lg:flex-row-reverse' : ''}`}>
              <div className={item.reversed ? 'lg:order-2' : ''}>
                <h2 className="text-3xl font-extrabold text-navy mb-4">{item.title}</h2>
                <p className="text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
              <div className={item.reversed ? 'lg:order-1' : ''}>
                <img src={item.img} alt={item.title} className="rounded-2xl shadow-xl w-full object-cover h-52 sm:h-72" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StatsCounter dark />
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-extrabold text-navy mb-4">Ready to Find Your Dream Home?</h2>
          <p className="text-gray-500 mb-8">Browse thousands of listings or speak with one of our expert agents today.</p>
          <div className="flex justify-center gap-4">
            <Link to="/listings" className="btn-primary">Browse Properties</Link>
            <Link to="/contact" className="btn-outline">Contact Us</Link>
          </div>
        </div>
      </section>

      <Footer />
    </motion.div>
  )
}
