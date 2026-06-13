import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Edit2, Trash2, Eye, MoreVertical, Search } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useListings } from '../../hooks/useListings'
import Badge from '../../components/ui/Badge'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import toast from 'react-hot-toast'

const formatPrice = (p) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(p)
const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function ManageListings() {
  const { profile } = useAuth()
  const { listings, loading, fetchMyListings, deleteListing, updateStatus } = useListings()
  const [search, setSearch] = useState('')
  const [deleteModal, setDeleteModal] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [statusModal, setStatusModal] = useState(null)

  useEffect(() => {
    fetchMyListings()
  }, [])

  const filtered = listings.filter(l =>
    l.title?.toLowerCase().includes(search.toLowerCase()) ||
    l.city?.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async () => {
    setDeleteLoading(true)
    try {
      await deleteListing(deleteModal.id)
      toast.success('Listing deleted')
      setDeleteModal(null)
      fetchMyListings()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete listing')
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleStatusChange = async (listing, status) => {
    try {
      await updateStatus(listing.id, status)
      toast.success(`Status updated to ${status}`)
      fetchMyListings()
      setStatusModal(null)
    } catch {
      toast.error('Failed to update status')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Manage Listings</h1>
          <p className="text-gray-500 text-sm mt-1">{filtered.length} listing{filtered.length !== 1 ? 's' : ''} found</p>
        </div>
        <Link to="/admin/listings/new" className="btn-primary">
          <Plus size={16} /> Add Listing
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search listings..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field pl-9"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="xl" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <p className="text-gray-400 font-semibold mb-3">No listings found</p>
          <Link to="/admin/listings/new" className="btn-primary text-sm">Add Your First Listing</Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 uppercase tracking-wide">Property</th>
                  <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 uppercase tracking-wide hidden md:table-cell">Type</th>
                  <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 uppercase tracking-wide">Price</th>
                  <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Date</th>
                  <th className="text-right px-5 py-3.5 text-xs font-bold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(listing => (
                  <tr key={listing.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          {listing.images?.[0] && (
                            <img src={listing.images[0]} alt="" className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-navy text-sm truncate max-w-[120px] sm:max-w-[180px] lg:max-w-xs">{listing.title}</p>
                          <p className="text-gray-400 text-xs">{listing.city}, {listing.state}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <div className="flex flex-col gap-1">
                        <Badge variant={listing.listing_type === 'sale' ? 'sale' : 'rent'} size="xs">
                          {listing.listing_type === 'sale' ? 'Sale' : 'Rent'}
                        </Badge>
                        <span className="text-xs text-gray-400 capitalize">{listing.property_type}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-bold text-primary text-sm">{formatPrice(listing.price)}</span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setStatusModal(listing)}
                        className="hover:opacity-80 transition-opacity"
                      >
                        <Badge variant={listing.status}>{listing.status}</Badge>
                      </button>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell text-gray-400 text-xs">
                      {formatDate(listing.created_at)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/listings/${listing.id}`}
                          target="_blank"
                          className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-navy transition-colors"
                          title="View"
                        >
                          <Eye size={15} />
                        </Link>
                        <Link
                          to={`/admin/listings/${listing.id}/edit`}
                          className="p-2 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={15} />
                        </Link>
                        {profile?.role === 'admin' && (
                          <button
                            onClick={() => setDeleteModal(listing)}
                            className="p-2 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Listing" size="sm">
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete <strong>"{deleteModal?.title}"</strong>? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteModal(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} loading={deleteLoading}>Delete</Button>
        </div>
      </Modal>

      {/* Status Modal */}
      <Modal isOpen={!!statusModal} onClose={() => setStatusModal(null)} title="Change Status" size="sm">
        <p className="text-gray-500 text-sm mb-4">Select a new status for <strong>"{statusModal?.title}"</strong></p>
        <div className="flex flex-col gap-2">
          {['available', 'sold', 'rented'].map(s => (
            <button
              key={s}
              onClick={() => handleStatusChange(statusModal, s)}
              className={`px-4 py-3 rounded-xl text-sm font-bold capitalize text-left transition-colors ${
                statusModal?.status === s
                  ? 'bg-primary text-white'
                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </Modal>
    </motion.div>
  )
}
