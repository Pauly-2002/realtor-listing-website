const express = require('express')
const router = express.Router()
const { authMiddleware, adminOnly } = require('../middleware/authMiddleware')
const {
  getListings, getListing, createListing,
  updateListing, deleteListing, updateStatus, getMyListings
} = require('../controllers/listingsController')

router.get('/', getListings)
router.get('/mine', authMiddleware, getMyListings)
router.get('/:id', getListing)
router.post('/', authMiddleware, createListing)
router.put('/:id', authMiddleware, updateListing)
router.delete('/:id', authMiddleware, adminOnly, deleteListing)
router.patch('/:id/status', authMiddleware, updateStatus)

module.exports = router
