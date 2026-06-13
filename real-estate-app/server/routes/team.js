const express = require('express')
const router = express.Router()
const { authMiddleware, adminOnly } = require('../middleware/authMiddleware')
const {
  getTeam, getAllTeam, getMember,
  inviteTeamMember, updateMember, deleteMember
} = require('../controllers/teamController')

router.get('/', getTeam)
router.get('/all', authMiddleware, adminOnly, getAllTeam)
router.get('/:id', getMember)
router.post('/invite', authMiddleware, adminOnly, inviteTeamMember)
router.put('/:id', authMiddleware, adminOnly, updateMember)
router.delete('/:id', authMiddleware, adminOnly, deleteMember)

module.exports = router
