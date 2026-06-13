import { useState, useEffect } from 'react'
import { Plus, X } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import ImageUploader from './ImageUploader'
import axios from 'axios'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

const defaultForm = {
  title: '', description: '', price: '', listing_type: 'sale',
  property_type: 'house', status: 'available', address: '',
  city: '', state: '', bedrooms: '', bathrooms: '', size_sqft: '',
  features: [], images: [], assigned_agent_id: ''
}

export default function ListingForm({ initialData, onSubmit, isLoading }) {
  const [form, setForm] = useState(defaultForm)
  const [featureInput, setFeatureInput] = useState('')
  const [agents, setAgents] = useState([])
  const { profile } = useAuth()

  useEffect(() => {
    if (initialData) {
      setForm({ ...defaultForm, ...initialData, features: initialData.features || [], images: initialData.images || [] })
    }
  }, [initialData])

  useEffect(() => {
    if (profile?.role === 'admin') {
      const fetchAgents = async () => {
        try {
          const { data: { session } } = await supabase.auth.getSession()
          const { data } = await axios.get(`${API_URL}/api/team/all`, {
            headers: { Authorization: `Bearer ${session?.access_token}` }
          })
          setAgents(data)
        } catch { /* ignore */ }
      }
      fetchAgents()
    }
  }, [profile])

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const addFeature = () => {
    const trimmed = featureInput.trim()
    if (trimmed && !form.features.includes(trimmed)) {
      set('features', [...form.features, trimmed])
      setFeatureInput('')
    }
  }

  const removeFeature = (f) => set('features', form.features.filter(x => x !== f))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      ...form,
      price: parseFloat(form.price),
      bedrooms: parseInt(form.bedrooms) || 0,
      bathrooms: parseInt(form.bathrooms) || 0,
      size_sqft: parseFloat(form.size_sqft) || 0,
      assigned_agent_id: form.assigned_agent_id || undefined
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Info */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-bold text-navy text-base mb-5">Basic Information</h3>
        <div className="space-y-4">
          <Input
            label="Property Title *"
            value={form.title}
            onChange={e => set('title', e.target.value)}
            placeholder="e.g. Modern 3-Bedroom Apartment"
            required
          />
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              rows={4}
              className="input-field resize-none"
              placeholder="Describe the property in detail..."
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Listing Type *</label>
              <div className="flex rounded-lg overflow-hidden border border-gray-200">
                {['sale', 'rent'].map(t => (
                  <button key={t} type="button" onClick={() => set('listing_type', t)}
                    className={`flex-1 py-2.5 text-sm font-bold capitalize transition-colors ${form.listing_type === t ? 'bg-primary text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
                    For {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <Input label="Price (USD) *" type="number" value={form.price}
              onChange={e => set('price', e.target.value)} placeholder="0" min="0" required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Property Type *</label>
              <select value={form.property_type} onChange={e => set('property_type', e.target.value)} className="input-field">
                {['house', 'apartment', 'land', 'commercial'].map(t => (
                  <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} className="input-field">
                {['available', 'sold', 'rented'].map(s => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-bold text-navy text-base mb-5">Location</h3>
        <div className="space-y-4">
          <Input label="Street Address" value={form.address} onChange={e => set('address', e.target.value)} placeholder="123 Main Street" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="City" value={form.city} onChange={e => set('city', e.target.value)} placeholder="New York" />
            <Input label="State" value={form.state} onChange={e => set('state', e.target.value)} placeholder="NY" />
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-bold text-navy text-base mb-5">Property Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input label="Bedrooms" type="number" value={form.bedrooms} onChange={e => set('bedrooms', e.target.value)} placeholder="0" min="0" />
          <Input label="Bathrooms" type="number" value={form.bathrooms} onChange={e => set('bathrooms', e.target.value)} placeholder="0" min="0" />
          <Input label="Size (sq ft)" type="number" value={form.size_sqft} onChange={e => set('size_sqft', e.target.value)} placeholder="0" min="0" />
        </div>
      </div>

      {/* Features */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-bold text-navy text-base mb-5">Features & Amenities</h3>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={featureInput}
            onChange={e => setFeatureInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addFeature() } }}
            placeholder="Type a feature and press Enter..."
            className="input-field flex-1"
          />
          <Button type="button" variant="outline" size="md" onClick={addFeature}>
            <Plus size={15} /> Add
          </Button>
        </div>
        {form.features.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {form.features.map(f => (
              <span key={f} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-light text-primary rounded-full text-sm font-semibold">
                {f}
                <button type="button" onClick={() => removeFeature(f)} className="hover:text-red-500 transition-colors">
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Images */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-bold text-navy text-base mb-5">Property Images</h3>
        <ImageUploader images={form.images} onChange={urls => set('images', urls)} />
      </div>

      {/* Agent assignment (admin only) */}
      {profile?.role === 'admin' && agents.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-navy text-base mb-5">Assign Agent</h3>
          <select
            value={form.assigned_agent_id}
            onChange={e => set('assigned_agent_id', e.target.value)}
            className="input-field"
          >
            <option value="">Assign to self</option>
            {agents.map(a => (
              <option key={a.id} value={a.id}>{a.full_name} ({a.email})</option>
            ))}
          </select>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => window.history.back()}>Cancel</Button>
        <Button type="submit" loading={isLoading}>
          {initialData ? 'Save Changes' : 'Create Listing'}
        </Button>
      </div>
    </form>
  )
}

