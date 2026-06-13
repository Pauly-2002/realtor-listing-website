import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Home, ChevronRight } from 'lucide-react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import ListingForm from '../../components/admin/ListingForm'
import { useListings } from '../../hooks/useListings'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

export default function EditListing() {
  const { id } = useParams()
  const { listing, loading, fetchListing, updateListing } = useListings()
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    fetchListing(id)
  }, [id])

  const handleSubmit = async (data) => {
    setSaving(true)
    try {
      await updateListing(id, data)
      toast.success('Listing updated successfully!')
      navigate('/admin/listings')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update listing')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center p-20">
      <LoadingSpinner size="xl" />
    </div>
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
          <Link to="/admin/listings" className="hover:text-primary flex items-center gap-1">
            <Home size={13} /> Listings
          </Link>
          <ChevronRight size={13} />
          <span className="text-navy font-semibold">Edit Listing</span>
        </div>
        <h1 className="text-2xl font-extrabold text-navy">Edit Listing</h1>
        {listing && <p className="text-gray-500 text-sm mt-1">{listing.title}</p>}
      </div>

      <div className="max-w-3xl">
        <ListingForm initialData={listing} onSubmit={handleSubmit} isLoading={saving} />
      </div>
    </motion.div>
  )
}
