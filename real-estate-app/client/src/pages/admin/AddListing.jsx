import { motion } from 'framer-motion'
import { Home, ChevronRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import ListingForm from '../../components/admin/ListingForm'
import { useListings } from '../../hooks/useListings'
import toast from 'react-hot-toast'
import { useState } from 'react'

export default function AddListing() {
  const { createListing } = useListings()
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (data) => {
    if (!data.title || !data.price) {
      toast.error('Title and price are required')
      return
    }
    setLoading(true)
    try {
      await createListing(data)
      toast.success('Listing created successfully!')
      navigate('/admin/listings')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create listing')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
          <Link to="/admin/listings" className="hover:text-primary flex items-center gap-1">
            <Home size={13} /> Listings
          </Link>
          <ChevronRight size={13} />
          <span className="text-navy font-semibold">Add New</span>
        </div>
        <h1 className="text-2xl font-extrabold text-navy">Add New Listing</h1>
        <p className="text-gray-500 text-sm mt-1">Fill in the details below to create a new property listing.</p>
      </div>

      <div className="max-w-3xl">
        <ListingForm onSubmit={handleSubmit} isLoading={loading} />
      </div>
    </motion.div>
  )
}
