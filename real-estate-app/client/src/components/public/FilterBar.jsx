import { useState } from 'react'
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react'
import Button from '../ui/Button'

const PROPERTY_TYPES = ['all', 'house', 'apartment', 'land', 'commercial']
const LISTING_TYPES = ['all', 'sale', 'rent']
const STATUSES = ['all', 'available', 'sold', 'rented']
const SORT_OPTIONS = [
  { value: 'created_at', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' }
]

export default function FilterBar({ filters, onChange, total, isLoading }) {
  const [showMobile, setShowMobile] = useState(false)

  const set = (key, val) => onChange({ ...filters, [key]: val })

  const hasFilters = filters.keyword || filters.property_type !== 'all' ||
    filters.listing_type !== 'all' || filters.status !== 'all' ||
    filters.bedrooms || filters.min_price || filters.max_price

  const clearAll = () => onChange({
    keyword: '', property_type: 'all', listing_type: 'all',
    status: 'all', bedrooms: '', min_price: '', max_price: '',
    sort: 'created_at', page: 1
  })

  const PillGroup = ({ label, options, active, onSelect }) => (
    <div>
      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => onSelect(opt)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full border capitalize transition-colors ${
              active === opt ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
            }`}
          >
            {opt === 'all' ? 'All' : opt}
          </button>
        ))}
      </div>
    </div>
  )

  const FilterContent = () => (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Search</p>
        <input
          type="text"
          placeholder="Keyword, city, address..."
          value={filters.keyword || ''}
          onChange={e => set('keyword', e.target.value)}
          className="input-field text-sm py-2"
        />
      </div>

      <PillGroup label="Property Type" options={PROPERTY_TYPES} active={filters.property_type || 'all'} onSelect={v => set('property_type', v)} />
      <PillGroup label="Listing Type" options={LISTING_TYPES} active={filters.listing_type || 'all'} onSelect={v => set('listing_type', v)} />
      <PillGroup label="Status" options={STATUSES} active={filters.status || 'all'} onSelect={v => set('status', v)} />

      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Bedrooms</p>
        <div className="flex flex-wrap gap-1.5">
          {['Any', '1', '2', '3', '4', '5+'].map(b => (
            <button
              key={b}
              onClick={() => set('bedrooms', b === 'Any' ? '' : b)}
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
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Price Range</p>
        <div className="flex gap-2">
          <input type="number" placeholder="Min" value={filters.min_price || ''}
            onChange={e => set('min_price', e.target.value)} className="input-field text-sm py-2 w-full" />
          <input type="number" placeholder="Max" value={filters.max_price || ''}
            onChange={e => set('max_price', e.target.value)} className="input-field text-sm py-2 w-full" />
        </div>
      </div>

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clearAll} className="w-full">
          <X size={14} /> Clear All Filters
        </Button>
      )}
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:block w-64 flex-shrink-0">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sticky top-24">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-navy">Filters</h3>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500">{isLoading ? '...' : total} results</span>
              <div className="relative">
                <select
                  value={filters.sort || 'created_at'}
                  onChange={e => set('sort', e.target.value)}
                  className="text-xs border border-gray-200 rounded-lg pl-2 pr-6 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary appearance-none"
                >
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
              </div>
            </div>
          </div>
          <FilterContent />
        </div>
      </div>

      {/* Mobile filter button + sheet */}
      <div className="lg:hidden w-full mb-2">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => setShowMobile(true)}>
            <SlidersHorizontal size={15} /> Filters {hasFilters && <span className="bg-primary text-white text-xs rounded-full px-1.5 py-0.5">!</span>}
          </Button>
          <div className="relative flex-1">
            <select
              value={filters.sort || 'created_at'}
              onChange={e => set('sort', e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:ring-2 focus:ring-primary appearance-none bg-white"
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
          </div>
          <span className="text-sm text-gray-500 whitespace-nowrap">{total} results</span>
        </div>

        {showMobile && (
          <div className="fixed inset-0 z-50 flex">
            <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobile(false)} />
            <div className="relative bg-white w-72 sm:w-80 max-w-[85vw] ml-auto h-full overflow-y-auto p-4 sm:p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-navy text-lg">Filters</h3>
                <button onClick={() => setShowMobile(false)} className="p-2 rounded-lg hover:bg-gray-100">
                  <X size={20} />
                </button>
              </div>
              <FilterContent />
              <Button onClick={() => setShowMobile(false)} className="w-full mt-5">
                Show {total} Results
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
