const { supabaseAdmin } = require('../config/supabase')
const { sanitizeSearch, isValidUUID, isValidImageUrl } = require('../utils/sanitize')

const MAX_LIMIT = 50

const LISTING_COLUMNS = [
  'title', 'description', 'price', 'address', 'city', 'state',
  'bedrooms', 'bathrooms', 'size_sqft', 'property_type', 'listing_type',
  'status', 'images', 'features', 'assigned_agent_id'
]

const ALLOWED_PROPERTY_TYPES = ['house', 'apartment', 'land', 'commercial']
const ALLOWED_LISTING_TYPES = ['sale', 'rent']
const ALLOWED_STATUSES = ['available', 'sold', 'rented']
const ALLOWED_SORTS = ['created_at', 'price_asc', 'price_desc']

const getListings = async (req, res) => {
  try {
    const {
      keyword, city, property_type, listing_type, status, bedrooms,
      min_price, max_price, sort = 'created_at'
    } = req.query

    const page  = Math.max(1, parseInt(req.query.page) || 1)
    const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(req.query.limit) || 10))

    let query = supabaseAdmin
      .from('listings')
      .select('*, agent:profiles!assigned_agent_id(id, full_name, avatar_url, phone, email)', { count: 'exact' })

    if (keyword) {
      const safe = sanitizeSearch(keyword)
      if (safe) {
        query = query.or(
          `title.ilike.%${safe}%,description.ilike.%${safe}%,city.ilike.%${safe}%,address.ilike.%${safe}%`
        )
      }
    }
    if (city && city !== 'all') query = query.ilike('city', `%${sanitizeSearch(city)}%`)
    if (property_type && ALLOWED_PROPERTY_TYPES.includes(property_type)) query = query.eq('property_type', property_type)
    if (listing_type && ALLOWED_LISTING_TYPES.includes(listing_type)) query = query.eq('listing_type', listing_type)
    if (status && ALLOWED_STATUSES.includes(status)) query = query.eq('status', status)

    const beds = parseInt(bedrooms)
    if (!isNaN(beds) && beds >= 0) query = query.eq('bedrooms', beds)

    const minP = parseFloat(min_price)
    const maxP = parseFloat(max_price)
    if (!isNaN(minP) && minP >= 0) query = query.gte('price', minP)
    if (!isNaN(maxP) && maxP >= 0) query = query.lte('price', maxP)

    const safeSort = ALLOWED_SORTS.includes(sort) ? sort : 'created_at'
    if (safeSort === 'price_asc') query = query.order('price', { ascending: true })
    else if (safeSort === 'price_desc') query = query.order('price', { ascending: false })
    else query = query.order('created_at', { ascending: false })

    const offset = (page - 1) * limit
    query = query.range(offset, offset + limit - 1)

    const { data, error, count } = await query
    if (error) throw error

    res.json({ listings: data, total: count, page, limit })
  } catch (err) {
    console.error('getListings error:', err.message)
    res.status(500).json({ error: 'Failed to fetch listings' })
  }
}

const getListing = async (req, res) => {
  try {
    if (!isValidUUID(req.params.id)) {
      return res.status(400).json({ error: 'Invalid listing ID' })
    }

    const { data, error } = await supabaseAdmin
      .from('listings')
      .select('*, agent:profiles!assigned_agent_id(id, full_name, avatar_url, phone, email, bio), creator:profiles!created_by(id, full_name)')
      .eq('id', req.params.id)
      .single()

    if (error || !data) return res.status(404).json({ error: 'Listing not found' })
    res.json(data)
  } catch (err) {
    console.error('getListing error:', err.message)
    res.status(500).json({ error: 'Failed to fetch listing' })
  }
}

const createListing = async (req, res) => {
  try {
    const listingData = {
      created_by: req.user.id,
      assigned_agent_id: req.body.assigned_agent_id || req.user.id
    }
    LISTING_COLUMNS.forEach(col => {
      if (req.body[col] !== undefined) listingData[col] = req.body[col]
    })

    if (!listingData.title || typeof listingData.title !== 'string') {
      return res.status(400).json({ error: 'Title is required' })
    }
    if (!listingData.price || isNaN(parseFloat(listingData.price))) {
      return res.status(400).json({ error: 'Valid price is required' })
    }
    if (listingData.property_type && !ALLOWED_PROPERTY_TYPES.includes(listingData.property_type)) {
      return res.status(400).json({ error: 'Invalid property type' })
    }
    if (listingData.listing_type && !ALLOWED_LISTING_TYPES.includes(listingData.listing_type)) {
      return res.status(400).json({ error: 'Invalid listing type' })
    }

    // Validate images array — only accept http/https URLs
    if (Array.isArray(listingData.images)) {
      listingData.images = listingData.images.filter(isValidImageUrl).slice(0, 10)
    }

    const { data, error } = await supabaseAdmin
      .from('listings')
      .insert(listingData)
      .select()
      .single()

    if (error) throw error
    res.status(201).json(data)
  } catch (err) {
    console.error('createListing error:', err.message)
    res.status(500).json({ error: 'Failed to create listing' })
  }
}

const updateListing = async (req, res) => {
  try {
    const { id } = req.params
    if (!isValidUUID(id)) return res.status(400).json({ error: 'Invalid listing ID' })

    const { data: existing, error: fetchError } = await supabaseAdmin
      .from('listings')
      .select('created_by, assigned_agent_id')
      .eq('id', id)
      .single()

    if (fetchError || !existing) return res.status(404).json({ error: 'Listing not found' })

    const isAdmin = req.profile.role === 'admin'
    const isOwner = existing.created_by === req.user.id
    const isAgent = existing.assigned_agent_id === req.user.id

    if (!isAdmin && !isOwner && !isAgent) {
      return res.status(403).json({ error: 'Not authorized to update this listing' })
    }

    const updatePayload = {}
    LISTING_COLUMNS.forEach(col => {
      if (req.body[col] !== undefined) updatePayload[col] = req.body[col]
    })

    if (updatePayload.property_type && !ALLOWED_PROPERTY_TYPES.includes(updatePayload.property_type)) {
      return res.status(400).json({ error: 'Invalid property type' })
    }
    if (updatePayload.listing_type && !ALLOWED_LISTING_TYPES.includes(updatePayload.listing_type)) {
      return res.status(400).json({ error: 'Invalid listing type' })
    }
    if (Array.isArray(updatePayload.images)) {
      updatePayload.images = updatePayload.images.filter(isValidImageUrl).slice(0, 10)
    }

    updatePayload.updated_at = new Date().toISOString()

    const { data, error } = await supabaseAdmin
      .from('listings')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (err) {
    console.error('updateListing error:', err.message)
    res.status(500).json({ error: 'Failed to update listing' })
  }
}

const deleteListing = async (req, res) => {
  try {
    if (!isValidUUID(req.params.id)) return res.status(400).json({ error: 'Invalid listing ID' })

    const { error } = await supabaseAdmin
      .from('listings')
      .delete()
      .eq('id', req.params.id)

    if (error) throw error
    res.json({ message: 'Listing deleted successfully' })
  } catch (err) {
    console.error('deleteListing error:', err.message)
    res.status(500).json({ error: 'Failed to delete listing' })
  }
}

const updateStatus = async (req, res) => {
  try {
    const { id } = req.params
    if (!isValidUUID(id)) return res.status(400).json({ error: 'Invalid listing ID' })

    const { status } = req.body
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' })
    }

    const { data: existing } = await supabaseAdmin
      .from('listings')
      .select('created_by, assigned_agent_id')
      .eq('id', id)
      .single()

    const isAdmin = req.profile.role === 'admin'
    const isOwner = existing?.created_by === req.user.id
    const isAgent = existing?.assigned_agent_id === req.user.id

    if (!isAdmin && !isOwner && !isAgent) {
      return res.status(403).json({ error: 'Not authorized' })
    }

    const { data, error } = await supabaseAdmin
      .from('listings')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (err) {
    console.error('updateStatus error:', err.message)
    res.status(500).json({ error: 'Failed to update status' })
  }
}

const getMyListings = async (req, res) => {
  try {
    let query = supabaseAdmin
      .from('listings')
      .select('*, agent:profiles!assigned_agent_id(id, full_name, avatar_url)')

    if (req.profile.role !== 'admin') {
      query = query.or(`created_by.eq.${req.user.id},assigned_agent_id.eq.${req.user.id}`)
    }

    query = query.order('created_at', { ascending: false })

    const { data, error } = await query
    if (error) throw error

    res.json(data)
  } catch (err) {
    console.error('getMyListings error:', err.message)
    res.status(500).json({ error: 'Failed to fetch listings' })
  }
}

module.exports = { getListings, getListing, createListing, updateListing, deleteListing, updateStatus, getMyListings }
