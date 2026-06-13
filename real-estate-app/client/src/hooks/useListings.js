import { useState, useCallback } from 'react'
import axios from 'axios'
import { supabase } from '../lib/supabase'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

const getAuthHeaders = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  return session ? { Authorization: `Bearer ${session.access_token}` } : {}
}

export const useListings = () => {
  const [listings, setListings] = useState([])
  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [total, setTotal] = useState(0)

  const fetchListings = useCallback(async (params = {}) => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await axios.get(`${API_URL}/api/listings`, { params })
      setListings(data.listings || [])
      setTotal(data.total || 0)
    } catch (err) {
      setError(err.response?.data?.error || err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchListing = useCallback(async (id) => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await axios.get(`${API_URL}/api/listings/${id}`)
      setListing(data)
    } catch (err) {
      setError(err.response?.data?.error || err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchMyListings = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const headers = await getAuthHeaders()
      const { data } = await axios.get(`${API_URL}/api/listings/mine`, { headers })
      setListings(data || [])
      setTotal(data?.length || 0)
    } catch (err) {
      setError(err.response?.data?.error || err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const createListing = async (listingData) => {
    const headers = await getAuthHeaders()
    const { data } = await axios.post(`${API_URL}/api/listings`, listingData, { headers })
    return data
  }

  const updateListing = async (id, listingData) => {
    const headers = await getAuthHeaders()
    const { data } = await axios.put(`${API_URL}/api/listings/${id}`, listingData, { headers })
    return data
  }

  const deleteListing = async (id) => {
    const headers = await getAuthHeaders()
    await axios.delete(`${API_URL}/api/listings/${id}`, { headers })
  }

  const updateStatus = async (id, status) => {
    const headers = await getAuthHeaders()
    const { data } = await axios.patch(`${API_URL}/api/listings/${id}/status`, { status }, { headers })
    return data
  }

  return {
    listings, listing, loading, error, total,
    fetchListings, fetchListing, fetchMyListings,
    createListing, updateListing, deleteListing, updateStatus
  }
}
