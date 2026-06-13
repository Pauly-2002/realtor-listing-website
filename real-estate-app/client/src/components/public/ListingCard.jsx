import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Bed, Bath, Maximize2, Heart } from 'lucide-react'
import Badge from '../ui/Badge'

const formatPrice = (price, listingType) => {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(price)
  return listingType === 'rent' ? `${formatted}/mo` : formatted
}

export default function ListingCard({ listing }) {
  const [liked, setLiked] = useState(false)
  const [imgError, setImgError] = useState(false)

  const thumb = !imgError && listing.images?.[0]
    ? listing.images[0]
    : 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80'

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300 }}
      className="card group hover:shadow-xl transition-shadow duration-300 border border-transparent hover:border-primary/20"
    >
      {/* Image */}
      <div className="relative overflow-hidden h-56">
        <img
          src={thumb}
          alt={listing.title}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
          <Link
            to={`/listings/${listing.id}`}
            className="opacity-0 group-hover:opacity-100 bg-white text-navy font-bold text-sm px-5 py-2 rounded-full transition-all duration-300 transform scale-90 group-hover:scale-100"
          >
            View Details
          </Link>
        </div>
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant={listing.listing_type === 'sale' ? 'sale' : 'rent'}>
            {listing.listing_type === 'sale' ? 'For Sale' : 'For Rent'}
          </Badge>
          {listing.status !== 'available' && (
            <Badge variant={listing.status}>{listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}</Badge>
          )}
        </div>
        <button
          onClick={() => setLiked(!liked)}
          className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow hover:bg-white transition-colors"
          aria-label="Favorite"
        >
          <Heart size={18} className={liked ? 'fill-red-500 text-red-500' : 'text-gray-400'} />
        </button>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-bold text-navy text-base mb-1 line-clamp-1 group-hover:text-primary transition-colors">
          <Link to={`/listings/${listing.id}`}>{listing.title}</Link>
        </h3>
        <div className="flex items-center gap-1 text-gray-500 text-sm mb-3">
          <MapPin size={14} className="text-primary flex-shrink-0" />
          <span className="line-clamp-1">{listing.city}, {listing.state}</span>
        </div>
        <p className="text-primary font-extrabold text-xl mb-4">
          {formatPrice(listing.price, listing.listing_type)}
        </p>
        <div className="flex items-center gap-4 pt-4 border-t border-gray-100 text-gray-500 text-sm">
          {listing.property_type !== 'land' && listing.property_type !== 'commercial' && (
            <>
              <div className="flex items-center gap-1.5">
                <Bed size={15} className="text-primary" />
                <span>{listing.bedrooms} <span className="hidden sm:inline">Beds</span></span>
              </div>
              <div className="flex items-center gap-1.5">
                <Bath size={15} className="text-primary" />
                <span>{listing.bathrooms} <span className="hidden sm:inline">Baths</span></span>
              </div>
            </>
          )}
          <div className="flex items-center gap-1.5 ml-auto">
            <Maximize2 size={15} className="text-primary" />
            <span>{listing.size_sqft?.toLocaleString()} sqft</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
