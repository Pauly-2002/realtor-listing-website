const { supabaseAdmin } = require('../config/supabase')
const { sanitizeText, isValidEmail, isValidUUID } = require('../utils/sanitize')

const VALID_SOURCES = ['contact', 'lead']

const submitContact = async (req, res) => {
  const { full_name, email, phone, subject, message, listing_id, source } = req.body

  const resolvedSource = VALID_SOURCES.includes(source) ? source : 'contact'
  const isLead = resolvedSource === 'lead'

  if (!full_name || !email) {
    return res.status(400).json({ error: 'Name and email are required' })
  }
  if (!isLead && !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' })
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address' })
  }
  if (listing_id && !isValidUUID(listing_id)) {
    return res.status(400).json({ error: 'Invalid listing reference' })
  }

  const payload = {
    full_name: sanitizeText(full_name, 100),
    email: sanitizeText(email, 254),
    phone: sanitizeText(phone || '', 30) || null,
    subject: sanitizeText(subject || '', 200) || null,
    message: sanitizeText(message || (isLead ? 'Lead captured via website popup' : ''), 5000),
    listing_id: listing_id || null,
    source: resolvedSource
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('contact_submissions')
      .insert(payload)
      .select('id')
      .single()

    if (error) throw error
    res.status(201).json({ message: 'Message sent successfully', id: data.id })
  } catch (err) {
    console.error('submitContact error:', err.message)
    res.status(500).json({ error: 'Failed to send message. Please try again.' })
  }
}

const getContacts = async (req, res) => {
  try {
    const { is_read, source } = req.query
    const page  = Math.max(1, parseInt(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20))

    let query = supabaseAdmin
      .from('contact_submissions')
      .select('*, listing:listings(id, title)', { count: 'exact' })

    if (is_read !== undefined) query = query.eq('is_read', is_read === 'true')
    if (source && VALID_SOURCES.includes(source)) query = query.eq('source', source)

    query = query.order('created_at', { ascending: false })
    const offset = (page - 1) * limit
    query = query.range(offset, offset + limit - 1)

    const { data, error, count } = await query
    if (error) throw error

    res.json({ contacts: data, total: count })
  } catch (err) {
    console.error('getContacts error:', err.message)
    res.status(500).json({ error: 'Failed to fetch contacts' })
  }
}

const exportContacts = async (req, res) => {
  try {
    const { source } = req.query

    let query = supabaseAdmin
      .from('contact_submissions')
      .select('id, full_name, email, phone, subject, message, source, is_read, created_at')
      .order('created_at', { ascending: false })

    if (source && VALID_SOURCES.includes(source)) query = query.eq('source', source)

    const { data, error } = await query
    if (error) throw error

    const headers = ['ID', 'Full Name', 'Email', 'Phone', 'Subject', 'Message', 'Source', 'Read', 'Date']
    const escape = (v) => {
      if (v == null) return ''
      const str = String(v).replace(/"/g, '""')
      return str.includes(',') || str.includes('"') || str.includes('\n') ? `"${str}"` : str
    }

    const rows = data.map(c => [
      c.id,
      c.full_name,
      c.email,
      c.phone || '',
      c.subject || '',
      c.message,
      c.source,
      c.is_read ? 'Yes' : 'No',
      new Date(c.created_at).toLocaleString('en-US')
    ].map(escape).join(','))

    const csv = [headers.join(','), ...rows].join('\r\n')
    const filename = source ? `${source}-leads.csv` : 'contacts.csv'

    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.send(csv)
  } catch (err) {
    console.error('exportContacts error:', err.message)
    res.status(500).json({ error: 'Failed to export contacts' })
  }
}

const markAsRead = async (req, res) => {
  try {
    if (!isValidUUID(req.params.id)) return res.status(400).json({ error: 'Invalid ID' })

    const { data, error } = await supabaseAdmin
      .from('contact_submissions')
      .update({ is_read: true })
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (err) {
    console.error('markAsRead error:', err.message)
    res.status(500).json({ error: 'Failed to update message' })
  }
}

const deleteContact = async (req, res) => {
  try {
    if (!isValidUUID(req.params.id)) return res.status(400).json({ error: 'Invalid ID' })

    const { error } = await supabaseAdmin
      .from('contact_submissions')
      .delete()
      .eq('id', req.params.id)

    if (error) throw error
    res.json({ message: 'Message deleted' })
  } catch (err) {
    console.error('deleteContact error:', err.message)
    res.status(500).json({ error: 'Failed to delete message' })
  }
}

module.exports = { submitContact, getContacts, exportContacts, markAsRead, deleteContact }
