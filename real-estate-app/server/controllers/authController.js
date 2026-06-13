const { supabaseAdmin } = require('../config/supabase')

const getProfile = async (req, res) => {
  try {
    res.json(req.profile)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

const updateProfile = async (req, res) => {
  const { full_name, phone, bio, avatar_url, is_visible_on_team_page } = req.body
  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ full_name, phone, bio, avatar_url, is_visible_on_team_page })
      .eq('id', req.user.id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

module.exports = { getProfile, updateProfile }
