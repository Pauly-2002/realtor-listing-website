import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Search } from 'lucide-react'
import Navbar from '../../components/public/Navbar'
import Footer from '../../components/public/Footer'

export default function NotFound() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 flex items-center justify-center bg-gray-50 px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="text-9xl font-extrabold text-primary/20 mb-4">404</div>
          <h1 className="text-3xl font-extrabold text-navy mb-3">Page Not Found</h1>
          <p className="text-gray-500 mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <div className="flex justify-center gap-3">
            <Link to="/" className="btn-primary">
              <Home size={16} /> Go Home
            </Link>
            <Link to="/listings" className="btn-outline">
              <Search size={16} /> Browse Listings
            </Link>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  )
}
