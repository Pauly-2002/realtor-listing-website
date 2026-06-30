import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, Mail, ChevronDown, ChevronUp, Trash2, Check, Search, Download, Users, Inbox } from 'lucide-react'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import axios from 'axios'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

const getHeaders = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  return { Authorization: `Bearer ${session?.access_token}` }
}

const formatDate = (d) => new Date(d).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
})

const SOURCE_FILTERS = [
  { key: 'all',     label: 'All',          icon: Inbox },
  { key: 'lead',    label: 'Leads',        icon: Users },
  { key: 'contact', label: 'Contact Form', icon: MessageSquare }
]

const READ_FILTERS = [
  { key: 'all',    label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'read',   label: 'Read' }
]

export default function Contacts() {
  const [contacts, setContacts] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [readFilter, setReadFilter] = useState('all')
  const [expanded, setExpanded] = useState(null)

  const fetchContacts = async () => {
    setLoading(true)
    try {
      const headers = await getHeaders()
      const params = {}
      if (readFilter === 'unread') params.is_read = false
      if (readFilter === 'read') params.is_read = true
      if (sourceFilter !== 'all') params.source = sourceFilter
      const { data } = await axios.get(`${API_URL}/api/contact`, { headers, params })
      setContacts(data.contacts || [])
      setTotal(data.total || 0)
    } catch { toast.error('Failed to load messages') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchContacts() }, [readFilter, sourceFilter])

  const handleMarkRead = async (id) => {
    try {
      const headers = await getHeaders()
      await axios.patch(`${API_URL}/api/contact/${id}/read`, {}, { headers })
      setContacts(prev => prev.map(c => c.id === id ? { ...c, is_read: true } : c))
    } catch { toast.error('Failed to update') }
  }

  const handleDelete = async (id) => {
    try {
      const headers = await getHeaders()
      await axios.delete(`${API_URL}/api/contact/${id}`, { headers })
      setContacts(prev => prev.filter(c => c.id !== id))
      toast.success('Message deleted')
    } catch { toast.error('Failed to delete') }
  }

  const handleExpand = (id) => {
    setExpanded(expanded === id ? null : id)
    const contact = contacts.find(c => c.id === id)
    if (contact && !contact.is_read) handleMarkRead(id)
  }

  const handleExportCSV = async () => {
    setExporting(true)
    try {
      const headers = await getHeaders()
      const params = {}
      if (sourceFilter !== 'all') params.source = sourceFilter
      const response = await axios.get(`${API_URL}/api/contact/export`, {
        headers,
        params,
        responseType: 'blob'
      })
      const filename = sourceFilter !== 'all' ? `${sourceFilter}-leads.csv` : 'contacts.csv'
      const url = URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }))
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
      toast.success('CSV downloaded')
    } catch { toast.error('Export failed') }
    finally { setExporting(false) }
  }

  const filtered = contacts.filter(c =>
    c.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.subject?.toLowerCase().includes(search.toLowerCase())
  )

  const unreadCount = contacts.filter(c => !c.is_read).length
  const leadCount = contacts.filter(c => c.source === 'lead').length

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 lg:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-navy flex flex-wrap items-center gap-2">
            Contact Submissions
            {unreadCount > 0 && (
              <span className="bg-primary text-white text-sm font-bold px-2 py-0.5 rounded-full">{unreadCount}</span>
            )}
          </h1>
          <p className="text-gray-500 text-sm mt-1">{total} total message{total !== 1 ? 's' : ''}</p>
        </div>

        <Button
          variant="outline"
          size="sm"
          loading={exporting}
          onClick={handleExportCSV}
          className="flex-shrink-0"
        >
          <Download size={15} />
          Export CSV {sourceFilter !== 'all' ? `(${sourceFilter}s)` : ''}
        </Button>
      </div>

      {/* Source tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {SOURCE_FILTERS.map(({ key, label, icon: Icon }) => {
          const count = key === 'lead' ? leadCount : key === 'contact' ? contacts.filter(c => c.source === 'contact').length : contacts.length
          return (
            <button
              key={key}
              onClick={() => setSourceFilter(key)}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap ${
                sourceFilter === key
                  ? 'bg-navy text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-navy'
              }`}
            >
              <Icon size={14} />
              {label}
              <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${sourceFilter === key ? 'bg-white/20' : 'bg-gray-100'}`}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Search + read filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search messages..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <div className="flex gap-2">
          {READ_FILTERS.map(f => (
            <button
              key={f.key}
              onClick={() => setReadFilter(f.key)}
              className={`px-4 py-2 text-sm font-semibold rounded-xl transition-colors ${
                readFilter === f.key ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-primary'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="xl" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <MessageSquare size={48} className="mx-auto text-gray-200 mb-3" />
          <p className="text-gray-400 font-semibold">No messages found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(c => (
            <div
              key={c.id}
              className={`bg-white rounded-2xl border transition-all ${
                !c.is_read ? 'border-primary/30 shadow-md' : 'border-gray-100 shadow-sm'
              }`}
            >
              <div
                className="flex items-center gap-4 px-5 py-4 cursor-pointer"
                onClick={() => handleExpand(c.id)}
              >
                <div className={`h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  !c.is_read ? 'bg-primary text-white' : 'bg-gray-100 text-gray-400'
                }`}>
                  {c.source === 'lead' ? <Users size={16} /> : <Mail size={16} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className={`font-bold text-sm ${!c.is_read ? 'text-navy' : 'text-gray-700'}`}>
                      {c.full_name}
                    </p>
                    {!c.is_read && <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />}
                    {c.source === 'lead' && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary uppercase tracking-wide">
                        Lead
                      </span>
                    )}
                  </div>
                  <p className="text-gray-400 text-xs truncate">{c.subject || c.email}</p>
                </div>
                {c.listing && (
                  <Badge variant="info" size="xs" className="hidden sm:flex flex-shrink-0">
                    {c.listing.title?.slice(0, 20)}...
                  </Badge>
                )}
                <span className="text-gray-400 text-xs flex-shrink-0 hidden md:block">
                  {formatDate(c.created_at)}
                </span>
                {expanded === c.id ? (
                  <ChevronUp size={16} className="text-gray-400" />
                ) : (
                  <ChevronDown size={16} className="text-gray-400" />
                )}
              </div>

              <AnimatePresence>
                {expanded === c.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-gray-100"
                  >
                    <div className="px-5 py-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                        <div>
                          <span className="text-gray-400 text-xs">Email</span>
                          <p className="font-semibold text-navy">{c.email}</p>
                        </div>
                        {c.phone && (
                          <div>
                            <span className="text-gray-400 text-xs">Phone</span>
                            <p className="font-semibold text-navy">{c.phone}</p>
                          </div>
                        )}
                        <div>
                          <span className="text-gray-400 text-xs">Received</span>
                          <p className="font-semibold text-navy">{formatDate(c.created_at)}</p>
                        </div>
                      </div>
                      {c.source === 'lead' ? (
                        <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 text-sm text-primary font-semibold">
                          Lead captured via website popup
                        </div>
                      ) : (
                        <>
                          {c.subject && (
                            <div>
                              <span className="text-xs text-gray-400">Subject</span>
                              <p className="font-semibold text-navy text-sm">{c.subject}</p>
                            </div>
                          )}
                          <div>
                            <span className="text-xs text-gray-400">Message</span>
                            <p className="text-gray-700 text-sm mt-1 leading-relaxed bg-gray-50 rounded-xl p-4">
                              {c.message}
                            </p>
                          </div>
                        </>
                      )}
                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        <a href={`mailto:${c.email}`} className="btn-primary text-sm py-2">
                          <Mail size={14} /> Reply
                        </a>
                        {!c.is_read && (
                          <Button variant="secondary" size="sm" onClick={() => handleMarkRead(c.id)}>
                            <Check size={14} /> Mark Read
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(c.id)}
                          className="sm:ml-auto text-red-400 hover:bg-red-50 hover:text-red-500"
                        >
                          <Trash2 size={14} /> Delete
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
