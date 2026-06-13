import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Home, Search } from 'lucide-react'
import Navbar from '../../components/public/Navbar'
import Footer from '../../components/public/Footer'
import ListingCard from '../../components/public/ListingCard'
import FilterBar from '../../components/public/FilterBar'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { useListings } from '../../hooks/useListings'

const ITEMS_PER_PAGE = 9

const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 }
}

export default function Listings() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { listings, total, loading, fetchListings } = useListings()

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    property_type: searchParams.get('property_type') || 'all',
    listing_type: searchParams.get('listing_type') || 'all',
    status: searchParams.get('status') || 'all',
    bedrooms: searchParams.get('bedrooms') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    sort: searchParams.get('sort') || 'created_at',
    city: searchParams.get('city') || '',
    page: parseInt(searchParams.get('page') || '1')
  })

  useEffect(() => {
    const params = {}
    Object.entries(filters).forEach(([k, v]) => { if (v && v !== 'all' && v !== '') params[k] = v })
    params.limit = ITEMS_PER_PAGE
    fetchListings(params)

    const urlParams = new URLSearchParams()
    Object.entries(filters).forEach(([k, v]) => { if (v && v !== 'all') urlParams.set(k, v) })
    setSearchParams(urlParams, { replace: true })
  }, [filters])

  const handleFilterChange = (newFilters) => {
    setFilters({ ...newFilters, page: 1 })
  }

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE)

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <Navbar />

      {/* Page Header */}
      <div
        className="pt-20 pb-14 hero-parallax relative"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1920&q=80')" }}
      >
        <div className="absolute inset-0 bg-navy/70" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white pt-6">
          <h1 className="text-2xl sm:text-4xl font-extrabold mb-2">All Properties</h1>
          <div className="flex items-center gap-2 text-gray-300 text-sm">
            <Home size={14} />
            <span>Home</span>
            <ChevronRight size={14} />
            <span className="text-primary">Listings</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          <FilterBar
            filters={filters}
            onChange={handleFilterChange}
            total={total}
            isLoading={loading}
          />

          <div className="flex-1 min-w-0 w-full">
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600 text-sm font-semibold">
                {loading ? 'Loading...' : `${listings.length} of ${total} properties`}
              </p>
            </div>

            {loading ? (
              <div className="flex justify-center py-24"><LoadingSpinner size="xl" /></div>
            ) : listings.length === 0 ? (
              <div className="text-center py-24">
                <Search size={60} className="mx-auto text-gray-200 mb-4" />
                <h3 className="text-xl font-bold text-gray-400 mb-2">No Properties Found</h3>
                <p className="text-gray-400 text-sm">Try adjusting your filters or search criteria.</p>
              </div>
            ) : (
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                initial="hidden"
                animate="visible"
                variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
              >
                {listings.map(listing => (
                  <motion.div key={listing.id} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
                    <ListingCard listing={listing} />
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))}
                  disabled={filters.page <= 1}
                  className="p-2 rounded-lg border border-gray-200 hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={18} />
                </button>
                {[...Array(totalPages)].map((_, i) => {
                  const p = i + 1
                  if (p === 1 || p === totalPages || Math.abs(p - filters.page) <= 2) {
                    return (
                      <button
                        key={p}
                        onClick={() => setFilters(prev => ({ ...prev, page: p }))}
                        className={`w-9 h-9 rounded-lg text-sm font-bold transition-colors ${
                          filters.page === p ? 'bg-primary text-white' : 'border border-gray-200 hover:border-primary hover:text-primary'
                        }`}
                      >
                        {p}
                      </button>
                    )
                  }
                  if (Math.abs(p - filters.page) === 3) return <span key={p} className="text-gray-400">…</span>
                  return null
                })}
                <button
                  onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))}
                  disabled={filters.page >= totalPages}
                  className="p-2 rounded-lg border border-gray-200 hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </motion.div>
  )
}
