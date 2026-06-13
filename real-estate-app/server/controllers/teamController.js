const { supabaseAdmin } = require('../config/supabase')
const { sanitizeText, isValidEmail, isValidUUID } = require('../utils/sanitize')

// Public endpoint — only expose non-sensitive fields
const PUBLIC_PROFILE_FIELDS = 'id, full_name, bio, avatar_url, role, phone, email, is_visible_on_team_page, created_at'

const getTeam = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select(PUBLIC_PROFILE_FIELDS)
      .eq('is_visible_on_team_page', true)
      .order('created_at', { ascending: true })

    if (error) throw error
    res.json(data)
  } catch (err) {
    console.error('getTeam error:', err.message)
    res.status(500).json({ error: 'Failed to fetch team' })
  }
}

const getAllTeam = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: true })

    if (error) throw error
    res.json(data)
  } catch (err) {
    console.error('getAllTeam error:', err.message)
    res.status(500).json({ error: 'Failed to fetch team' })
  }
}

const getMember = async (req, res) => {
  try {
    if (!isValidUUID(req.params.id)) return res.status(400).json({ error: 'Invalid ID' })

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select(PUBLIC_PROFILE_FIELDS)
      .eq('id', req.params.id)
      .single()

    if (error || !data) return res.status(404).json({ error: 'Team member not found' })
    res.json(data)
  } catch (err) {
    console.error('getMember error:', err.message)
    res.status(500).json({ error: 'Failed to fetch member' })
  }
}

const inviteTeamMember = async (req, res) => {
  const { full_name, email, password, phone, role = 'agent' } = req.body

  if (!full_name || !email || !password) {
    return res.status(400).json({ error: 'Full name, email, and password are required' })
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Invalid email address' })
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' })
  }

  try {
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name }
    })

    if (authError) throw authError

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert({
        id: authData.user.id,
        email,
        full_name,
        phone: phone || null,
        role: ['admin', 'agent'].includes(role) ? role : 'agent'
      })
      .select()
      .single()

    if (profileError) throw profileError

    res.status(201).json({ message: 'Team member invited successfully', profile })
  } catch (err) {
    console.error('inviteTeamMember error:', err.message)
    res.status(500).json({ error: 'Failed to invite team member' })
  }
}

const updateMember = async (req, res) => {
  try {
    const { full_name, phone, bio, avatar_url, is_visible_on_team_page, role } = req.body

    const updatePayload = { full_name, phone, bio, avatar_url, is_visible_on_team_page }

    // Only admins can change roles; prevent demoting the last admin
    if (role && ['admin', 'agent'].includes(role)) {
      if (role === 'agent') {
        const { count } = await supabaseAdmin
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'admin')
        if (count <= 1) {
          return res.status(400).json({ error: 'Cannot remove the last admin' })
        }
      }
      updatePayload.role = role
    }

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(updatePayload)
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (err) {
    console.error('updateMember error:', err.message)
    res.status(500).json({ error: 'Failed to update team member' })
  }
}

const deleteMember = async (req, res) => {
  try {
    if (!isValidUUID(req.params.id)) return res.status(400).json({ error: 'Invalid ID' })

    // Prevent deleting the last admin
    const { data: target } = await supabaseAdmin.from('profiles').select('role').eq('id', req.params.id).single()
    if (target?.role === 'admin') {
      const { count } = await supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'admin')
      if (count <= 1) return res.status(400).json({ error: 'Cannot delete the last admin' })
    }

    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(req.params.id)
    if (authError) throw authError

    res.json({ message: 'Team member deleted successfully' })
  } catch (err) {
    console.error('deleteMember error:', err.message)
    res.status(500).json({ error: 'Failed to delete team member' })
  }
}

module.exports = { getTeam, getAllTeam, getMember, inviteTeamMember, updateMember, deleteMember }
