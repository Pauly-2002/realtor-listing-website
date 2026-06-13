// Strip characters with special meaning in PostgREST filter syntax
// to prevent filter injection through query params.
const sanitizeSearch = (str, maxLen = 100) => {
  if (!str || typeof str !== 'string') return ''
  return str.replace(/[,.()"*\\]/g, '').slice(0, maxLen).trim()
}

const sanitizeText = (str, maxLen = 2000) => {
  if (!str || typeof str !== 'string') return ''
  return str.slice(0, maxLen).trim()
}

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

const isValidUUID = (id) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)

const isValidImageUrl = (url) => {
  try {
    const u = new URL(url)
    return ['http:', 'https:'].includes(u.protocol)
  } catch {
    return false
  }
}

module.exports = { sanitizeSearch, sanitizeText, isValidEmail, isValidUUID, isValidImageUrl }
