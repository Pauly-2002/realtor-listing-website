const { supabaseAdmin } = require('../config/supabase')

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }

  const token = authHeader.split(' ')[1]

  try {
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)
    if (error || !user) {
      return res.status(401).json({ error: 'Invalid or expired token' })
    }

    let { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (!profile) {
      const { data: created, error: createError } = await supabaseAdmin
        .from('profiles')
        .insert({
          id: user.id,
          email: user.email,
          full_name: user.user_metadata?.full_name || user.email.split('@')[0],
          role: 'agent'
        })
        .select()
        .single()

      if (createError) {
        return res.status(401).json({ error: 'Failed to initialize user profile' })
      }
      profile = created
    }

    req.user = user
    req.profile = profile
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Authentication failed' })
  }
}

const adminOnly = (req, res, next) => {
  if (req.profile?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }
  next()
}

module.exports = { authMiddleware, adminOnly }
