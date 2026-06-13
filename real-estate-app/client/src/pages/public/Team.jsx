import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Home, ChevronRight } from 'lucide-react'
import Navbar from '../../components/public/Navbar'
import Footer from '../../components/public/Footer'
import TeamCard from '../../components/public/TeamCard'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

export default function Team() {
  const [team, setTeam] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API_URL}/api/team`)
      .then(({ data }) => setTeam(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Navbar />

      {/* Header */}
      <div
        className="pt-20 pb-20 hero-parallax relative"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920&q=80')" }}
      >
        <div className="absolute inset-0 bg-navy/70" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white mb-3">Our Team</h1>
          <div className="flex items-center gap-2 text-gray-300 text-sm">
            <Home size={14} /><span>Home</span><ChevronRight size={14} /><span className="text-primary">Team</span>
          </div>
        </div>
      </div>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Meet Our Expert Agents</h2>
            <div className="w-16 h-1 bg-primary rounded-full mx-auto mt-3 mb-3" />
            <p className="section-subtitle">Dedicated professionals ready to help you find your perfect property</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><LoadingSpinner size="xl" /></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {team.map(member => (
                <TeamCard key={member.id} member={member} />
              ))}
            </div>
          )}

          {!loading && team.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <p className="text-lg font-semibold">No team members to display</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </motion.div>
  )
}

