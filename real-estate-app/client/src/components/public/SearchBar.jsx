import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, SlidersHorizontal, ChevronDown } from 'lucide-react'
import Button from '../ui/Button'

const PROPERTY_TYPES = ['All Types', 'House', 'Apartment', 'Land', 'Commercial']
const CITIES = ['All Cities', 'New York', 'Los Angeles', 'Miami', 'Chicago', 'Houston', 'Phoenix']

export default function SearchBar() {
  const [listingType, setListingType] = useState('sale')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [filters, setFilters] = useState({
    keyword: '', property_type: '', city: '',
    min_price: '', max_price: '', bedrooms: '', bathrooms: ''
  })
  const navigate = useNavigate()

  const set = (key, val) => setFilters(prev => ({ ...prev, [key]: val }))

  const handleSearch = () => {
    const params = new URLSearchParams()
    params.set('listing_type', listingType)
    if (filters.keyword) params.set('keyword', filters.keyword)
    if (filters.property_type && filters.property_type !== 'All Types') params.set('property_type', filters.property_type.toLowerCase())
    if (filters.city && filters.city !== 'All Cities') params.set('city', filters.city)
    if (filters.min_price) params.set('min_price', filters.min_price)
    if (filters.max_price) params.set('max_price', filters.max_price)
    if (filters.bedrooms) params.set('bedrooms', filters.bedrooms)
    navigate(`/listings?${params.toString()}`)
  }

  const amenities = ['Swimming Pool', 'Garage', 'Garden', 'Gym', 'Balcony', 'Fireplace', 'Smart Home', 'Security System', 'Air Conditioning']

  return (
    <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full mx-auto overflow-hidden">
      {/* Tabs */}
      <div className="flex">
        {['sale', 'rent'].map(type => (
          <button
            key={type}
            onClick={() => setListingType(type)}
            className={`flex-1 py-3.5 text-sm font-bold transition-colors ${
              listingType === type ? 'bg-primary text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
            }`}
          >
            For {type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}
      </div>

      <div className="p-5">
        {/* Main row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-3">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by keyword, address..."
              value={filters.keyword}
              onChange={e => set('keyword', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="relative">
            <select
              value={filters.property_type}
              onChange={e => set('property_type', e.target.value)}
              className="appearance-none w-full sm:w-40 pl-4 pr-8 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white"
            >
              {PROPERTY_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          <div className="relative">
            <select
              value={filters.city}
              onChange={e => set('city', e.target.value)}
              className="appearance-none w-full sm:w-40 pl-4 pr-8 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white"
            >
              {CITIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors font-semibold"
          >
            <SlidersHorizontal size={15} />
            Advanced Search
            <ChevronDown size={14} className={`transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
          </button>
          <Button onClick={handleSearch} size="md">
            <Search size={15} /> Search Now
          </Button>
        </div>

        {/* Advanced */}
        {showAdvanced && (
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">Min Price</label>
                <input type="number" placeholder="$0" value={filters.min_price} onChange={e => set('min_price', e.target.value)}
                  className="input-field text-sm py-2" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">Max Price</label>
                <input type="number" placeholder="No limit" value={filters.max_price} onChange={e => set('max_price', e.target.value)}
                  className="input-field text-sm py-2" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-2">Bedrooms</label>
              <div className="flex gap-2 flex-wrap">
                {['Any', '1', '2', '3', '4', '5+'].map(b => (
                  <button key={b} onClick={() => set('bedrooms', b === 'Any' ? '' : b)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-colors ${
                      (b === 'Any' && !filters.bedrooms) || filters.bedrooms === b
                        ? 'bg-primary text-white border-primary'
                        : 'border-gray-200 text-gray-600 hover:border-primary'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-2">Amenities</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {amenities.map(a => (
                  <label key={a} className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                    <input type="checkbox" className="accent-primary w-3.5 h-3.5" />
                    {a}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
