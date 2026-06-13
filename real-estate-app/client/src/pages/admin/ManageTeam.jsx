import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { UserPlus } from 'lucide-react'
import TeamMemberCard from '../../components/admin/TeamMemberCard'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import axios from 'axios'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

const getHeaders = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  return { Authorization: `Bearer ${session?.access_token}` }
}

const emptyForm = { full_name: '', email: '', password: '', phone: '', role: 'agent' }

export default function ManageTeam() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [editMember, setEditMember] = useState(null)
  const [deleteModal, setDeleteModal] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [editForm, setEditForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const fetchTeam = async () => {
    setLoading(true)
    try {
      const headers = await getHeaders()
      const { data } = await axios.get(`${API_URL}/api/team/all`, { headers })
      setMembers(data)
    } catch { toast.error('Failed to load team members') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchTeam() }, [])

  const handleInvite = async (e) => {
    e.preventDefault()
    if (!form.full_name || !form.email || !form.password) { toast.error('Name, email and password are required'); return }
    setSaving(true)
    try {
      const headers = await getHeaders()
      await axios.post(`${API_URL}/api/team/invite`, form, { headers })
      toast.success('Team member invited successfully!')
      setInviteOpen(false)
      setForm(emptyForm)
      fetchTeam()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to invite team member')
    } finally { setSaving(false) }
  }

  const handleEdit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const headers = await getHeaders()
      await axios.put(`${API_URL}/api/team/${editMember.id}`, editForm, { headers })
      toast.success('Member updated')
      setEditMember(null)
      fetchTeam()
    } catch { toast.error('Failed to update member') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      const headers = await getHeaders()
      await axios.delete(`${API_URL}/api/team/${deleteModal.id}`, { headers })
      toast.success('Member deleted')
      setDeleteModal(null)
      fetchTeam()
    } catch { toast.error('Failed to delete member') }
    finally { setDeleting(false) }
  }

  const handleToggleVisibility = async (member) => {
    try {
      const headers = await getHeaders()
      await axios.put(`${API_URL}/api/team/${member.id}`, {
        ...member,
        is_visible_on_team_page: !member.is_visible_on_team_page
      }, { headers })
      toast.success(member.is_visible_on_team_page ? 'Hidden from team page' : 'Visible on team page')
      fetchTeam()
    } catch { toast.error('Failed to update visibility') }
  }

  const openEdit = (member) => {
    setEditMember(member)
    setEditForm({ full_name: member.full_name, phone: member.phone || '', bio: member.bio || '', avatar_url: member.avatar_url || '', is_visible_on_team_page: member.is_visible_on_team_page, role: member.role })
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Manage Team</h1>
          <p className="text-gray-500 text-sm mt-1">{members.length} team member{members.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => setInviteOpen(true)}>
          <UserPlus size={16} /> Invite Member
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="xl" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {members.map(m => (
            <TeamMemberCard
              key={m.id}
              member={m}
              onEdit={openEdit}
              onDelete={setDeleteModal}
              onToggleVisibility={handleToggleVisibility}
            />
          ))}
        </div>
      )}

      {/* Invite Modal */}
      <Modal isOpen={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite Team Member">
        <form onSubmit={handleInvite} className="space-y-4">
          <Input label="Full Name *" value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} placeholder="Jane Smith" required />
          <Input label="Email *" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="jane@estatehub.com" required />
          <Input label="Password *" type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="Min 8 characters" required />
          <Input label="Phone" type="tel" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+1 (555) 000-0000" />
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Role</label>
            <div className="flex rounded-lg overflow-hidden border border-gray-200">
              {['agent', 'admin'].map(r => (
                <button key={r} type="button" onClick={() => setForm(p => ({ ...p, role: r }))}
                  className={`flex-1 py-2.5 text-sm font-bold capitalize transition-colors ${form.role === r ? 'bg-primary text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Send Invitation</Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editMember} onClose={() => setEditMember(null)} title="Edit Member">
        <form onSubmit={handleEdit} className="space-y-4">
          <Input label="Full Name" value={editForm.full_name || ''} onChange={e => setEditForm(p => ({ ...p, full_name: e.target.value }))} />
          <Input label="Phone" value={editForm.phone || ''} onChange={e => setEditForm(p => ({ ...p, phone: e.target.value }))} />
          <Input label="Avatar URL" value={editForm.avatar_url || ''} onChange={e => setEditForm(p => ({ ...p, avatar_url: e.target.value }))} placeholder="https://..." />
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Bio</label>
            <textarea value={editForm.bio || ''} onChange={e => setEditForm(p => ({ ...p, bio: e.target.value }))} rows={3} className="input-field resize-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Role</label>
            <div className="flex rounded-lg overflow-hidden border border-gray-200">
              {['agent', 'admin'].map(r => (
                <button key={r} type="button" onClick={() => setEditForm(p => ({ ...p, role: r }))}
                  className={`flex-1 py-2.5 text-sm font-bold capitalize transition-colors ${editForm.role === r ? 'bg-primary text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
                  {r}
                </button>
              ))}
            </div>
            {editForm.role === 'admin' && (
              <p className="text-xs text-amber-600 mt-1">âš  Admins can manage all listings, team members, and contact submissions.</p>
            )}
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={editForm.is_visible_on_team_page ?? true}
              onChange={e => setEditForm(p => ({ ...p, is_visible_on_team_page: e.target.checked }))}
              className="accent-primary w-4 h-4" />
            <span className="text-sm font-semibold text-gray-700">Show on team page</span>
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setEditMember(null)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Changes</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Member" size="sm">
        <p className="text-gray-600 mb-6">Delete <strong>{deleteModal?.full_name}</strong>? Their account and profile will be permanently removed.</p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteModal(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} loading={deleting}>Delete</Button>
        </div>
      </Modal>
    </motion.div>
  )
}

