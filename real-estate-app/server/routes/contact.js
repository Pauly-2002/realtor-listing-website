const express = require('express')
const router = express.Router()
const { authMiddleware, adminOnly } = require('../middleware/authMiddleware')
const { submitContact, getContacts, exportContacts, markAsRead, deleteContact } = require('../controllers/contactController')

router.post('/', submitContact)
router.get('/export', authMiddleware, adminOnly, exportContacts)
router.get('/', authMiddleware, adminOnly, getContacts)
router.patch('/:id/read', authMiddleware, adminOnly, markAsRead)
router.delete('/:id', authMiddleware, adminOnly, deleteContact)

module.exports = router
