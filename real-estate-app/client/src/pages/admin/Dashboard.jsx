import { useEffect, useState, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Home, List, CheckCircle, Users, MessageSquare,
  Plus, ChevronRight, TrendingUp, RefreshCw, AlertCircle, Newspaper
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Badge from '../../components/ui/Badge'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'
const MAX_RETRIES = 3
const RETRY_DELAY_MS = 1500

const formatPrice = (p) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(p)
const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export default function Dashboard() {
  const { profile, token } = useAuth()
  const [stats, setStats] = useState({ total: 0, available: 0, soldRented: 0, agents: 0, unreadContacts: 0 })
  const [recentListings, setRecentListings] = useState([])
  const [contacts, setContacts] = useState([])
  const [statsLoading, setStatsLoading] = useState(true)
  const [statsError, setStatsError] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const abortRef = useRef(null)

  const refresh = useCallback(() => {
    setStatsLoading(true)
    setStatsError(null)
    setRefreshKey((k) => k + 1)
  }, [])

  useEffect(() => {
    if (!profile || !token) {
      setStatsLoading(false)
      return
    }

    // Cancel any in-flight request from a previous render
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    const headers = { Authorization: `Bearer ${token}` }

    const loadStats = async (attempt = 1) => {
      try {
        const signal = controller.signal

        const listRes = await axios.get(`${API_URL}/api/listings/mine`, { headers, signal })
        const all = listRes.data || []
        const available = all.filter((l) => l.status === 'available').length
        const soldRented = all.filter((l) => l.status !== 'available').length

        let agents = 0
        let unreadContacts = 0

        if (profile.role === 'admin') {
          const [teamRes, contactRes, recentRes] = await Promise.all([
            axios.get(`${API_URL}/api/team/all`, { headers, signal }),
            axios.get(`${API_URL}/api/contact?is_read=false`, { headers, signal }),
            axios.get(`${API_URL}/api/contact?limit=5`, { headers, signal }),
          ])
          agents = teamRes.data?.length || 0
          unreadContacts = contactRes.data?.total || 0
          setContacts(recentRes.data?.contacts || [])
        }

        if (!signal.aborted) {
          setStats({ total: all.length, available, soldRented, agents, unreadContacts })
          setRecentListings(all.slice(0, 5))
          setStatsError(null)
          setStatsLoading(false)
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') return

        console.error(`Dashboard stats attempt ${attempt} failed:`, err.response?.data || err.message)

        if (attempt < MAX_RETRIES) {
          await sleep(RETRY_DELAY_MS * attempt)
          if (!controller.signal.aborted) await loadStats(attempt + 1)
        } else {
          if (!controller.signal.aborted) {
            setStatsError(err.response?.data?.error || 'Could not load stats. Check your connection or server.')
            setStatsLoading(false)
          }
        }
      }
    }

    loadStats()

    return () => controller.abort()
  }, [profile, token, refreshKey])

  const statCards = [
    { label: 'Total Listings', value: stats.total, icon: <List size={22} />, color: 'bg-blue-50 text-blue-600', href: '/admin/listings' },
    { label: 'Available', value: stats.available, icon: <CheckCircle size={22} />, color: 'bg-green-50 text-green-600', href: '/admin/listings' },
    { label: 'Sold / Rented', value: stats.soldRented, icon: <TrendingUp size={22} />, color: 'bg-primary-light text-primary', href: '/admin/listings' },
    ...(profile?.role === 'admin' ? [
      { label: 'Team Members', value: stats.agents, icon: <Users size={22} />, color: 'bg-purple-50 text-purple-600', href: '/admin/team' },
      { label: 'Unread Messages', value: stats.unreadContacts, icon: <MessageSquare size={22} />, color: 'bg-yellow-50 text-yellow-600', href: '/admin/contacts' },
      { label: 'Blog Posts', value: 'Manage', icon: <Newspaper size={22} />, color: 'bg-orange-50 text-orange-600', href: '/admin/blog' },
    ] : []),
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">
            Welcome back, {profile?.full_name?.split(' ')[0] || 'there'}! 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">Here's what's happening with your listings today.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={refresh}
            disabled={statsLoading}
            className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 text-gray-500 hover:text-navy hover:border-gray-300 text-sm font-semibold transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={statsLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <Link to="/admin/listings/new" className="btn-primary hidden sm:flex">
            <Plus size={16} /> Add Listing
          </Link>
        </div>
      </div>

      {/* Stats */}
      {statsLoading ? (
        <div className="flex flex-col items-center justify-center py-10 gap-2">
          <LoadingSpinner />
          <p className="text-gray-400 text-xs">Loading stats…</p>
        </div>
      ) : !profile ? (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl px-5 py-4 mb-8">
          <AlertCircle size={18} className="flex-shrink-0" />
          <div className="text-sm">
            <p className="font-bold">Cannot reach the server</p>
            <p className="text-red-500 text-xs mt-0.5">Make sure the backend is running and <code>VITE_API_URL</code> points to it.</p>
          </div>
        </div>
      ) : statsError ? (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl px-5 py-4 mb-8">
          <AlertCircle size={18} className="flex-shrink-0" />
          <div className="flex-1 text-sm">
            <p className="font-bold">Failed to load dashboard stats</p>
            <p className="text-red-500 text-xs mt-0.5">{statsError}</p>
          </div>
          <button
            onClick={refresh}
            className="text-xs font-bold underline underline-offset-2 hover:no-underline flex-shrink-0"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
          {statCards.map((card, i) => (
            <Link key={i} to={card.href}>
              <motion.div
                whileHover={{ y: -3 }}
                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className={`inline-flex items-center justify-center h-11 w-11 rounded-xl ${card.color} mb-3`}>
                  {card.icon}
                </div>
                <p className="text-2xl font-extrabold text-navy">{card.value}</p>
                <p className="text-gray-500 text-xs font-semibold mt-0.5">{card.label}</p>
              </motion.div>
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Listings */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-bold text-navy">Recent Listings</h2>
            <Link to="/admin/listings" className="text-primary text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          {statsLoading ? (
            <div className="flex justify-center py-8"><LoadingSpinner /></div>
          ) : recentListings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <Home size={40} className="mb-2 opacity-30" />
              <p className="text-sm font-semibold">No listings yet</p>
              <Link to="/admin/listings/new" className="mt-3 text-primary text-sm font-semibold">Add your first listing</Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentListings.map((listing) => (
                <div key={listing.id} className="flex items-center gap-4 px-6 py-3 hover:bg-gray-50 transition-colors">
                  <div className="h-12 w-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                    {listing.images?.[0] && (
                      <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-navy text-sm truncate">{listing.title}</p>
                    <p className="text-gray-400 text-xs">{listing.city}, {listing.state}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-primary font-bold text-sm">{formatPrice(listing.price)}</p>
                    <Badge variant={listing.status} size="xs">{listing.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Contacts (admin only) */}
        {profile?.role === 'admin' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-bold text-navy">Recent Inquiries</h2>
              <Link to="/admin/contacts" className="text-primary text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all">
                View all <ChevronRight size={14} />
              </Link>
            </div>
            {contacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <MessageSquare size={40} className="mb-2 opacity-30" />
                <p className="text-sm font-semibold">No inquiries yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {contacts.map((c) => (
                  <div key={c.id} className={`px-6 py-3 ${!c.is_read ? 'bg-primary-light' : 'hover:bg-gray-50'} transition-colors`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold truncate ${!c.is_read ? 'text-navy' : 'text-gray-700'}`}>{c.full_name}</p>
                        <p className="text-gray-400 text-xs truncate">{c.subject || c.email}</p>
                      </div>
                      <div className="flex-shrink-0 text-right">
                        <p className="text-gray-400 text-xs">{formatDate(c.created_at)}</p>
                        {!c.is_read && <span className="inline-block w-2 h-2 rounded-full bg-primary mt-1" />}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}
