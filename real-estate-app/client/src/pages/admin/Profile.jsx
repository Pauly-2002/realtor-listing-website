import { useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, Save, Lock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

export default function Profile() {
  const { profile, refreshProfile } = useAuth()
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    bio: profile?.bio || '',
    avatar_url: profile?.avatar_url || ''
  })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' })
  const [pwSaving, setPwSaving] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { toast.error('Avatar must be under 2MB'); return }
    setUploading(true)
    try {
      const ext = file.name.split('.').pop()
      const fileName = `${profile.id}.${ext}`
      const { error } = await supabase.storage.from('avatars').upload(fileName, file, { upsert: true })
      if (error) throw error
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName)
      set('avatar_url', publicUrl)
      toast.success('Avatar uploaded!')
    } catch (err) {
      toast.error('Upload failed: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      await axios.put(`${API_URL}/api/auth/profile`, form, {
        headers: { Authorization: `Bearer ${session?.access_token}` }
      })
      await refreshProfile()
      toast.success('Profile updated!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (pwForm.newPw !== pwForm.confirm) { toast.error('Passwords do not match'); return }
    if (pwForm.newPw.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setPwSaving(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: pwForm.newPw })
      if (error) throw error
      toast.success('Password updated successfully!')
      setPwForm({ current: '', newPw: '', confirm: '' })
    } catch (err) {
      toast.error(err.message)
    } finally {
      setPwSaving(false)
    }
  }

  const initials = profile?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-navy">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Update your personal information and password.</p>
      </div>

      <div className="max-w-2xl w-full space-y-6">
        {/* Profile Form */}
        <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-bold text-navy text-lg mb-5">Personal Information</h2>

          {/* Avatar */}
          <div className="flex items-center gap-5 mb-6 pb-6 border-b border-gray-100">
            <div className="relative">
              {form.avatar_url ? (
                <img src={form.avatar_url} alt="Avatar" className="h-20 w-20 rounded-full object-cover border-4 border-gray-100" />
              ) : (
                <div className="h-20 w-20 rounded-full bg-primary text-white flex items-center justify-center text-2xl font-bold border-4 border-gray-100">
                  {initials}
                </div>
              )}
              <label className="absolute -bottom-1 -right-1 h-8 w-8 bg-primary text-white rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-hover transition-colors shadow">
                <Camera size={14} />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={uploading} />
              </label>
            </div>
            <div>
              <p className="font-bold text-navy">{profile?.full_name}</p>
              <p className="text-gray-400 text-sm capitalize">{profile?.role}</p>
              {uploading && <p className="text-primary text-xs mt-1 animate-pulse">Uploading...</p>}
            </div>
          </div>

          <div className="space-y-4">
            <Input label="Full Name" value={form.full_name} onChange={e => set('full_name', e.target.value)} />
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
              <input value={profile?.email || ''} disabled className="input-field bg-gray-50 text-gray-400 cursor-not-allowed" />
              <p className="text-xs text-gray-400 mt-1">Email cannot be changed here.</p>
            </div>
            <Input label="Phone" type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+1 (555) 000-0000" />
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Bio</label>
              <textarea value={form.bio} onChange={e => set('bio', e.target.value)} rows={4}
                className="input-field resize-none" placeholder="Tell clients about yourself..." />
            </div>
          </div>

          <div className="flex justify-end mt-5">
            <Button type="submit" loading={saving}>
              <Save size={15} /> Save Changes
            </Button>
          </div>
        </form>

        {/* Password */}
        <form onSubmit={handlePasswordChange} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-10 w-10 bg-primary-light text-primary rounded-xl flex items-center justify-center">
              <Lock size={18} />
            </div>
            <h2 className="font-bold text-navy text-lg">Change Password</h2>
          </div>
          <div className="space-y-4">
            <Input label="New Password" type="password" value={pwForm.newPw}
              onChange={e => setPwForm(p => ({ ...p, newPw: e.target.value }))} placeholder="Min 6 characters" />
            <Input label="Confirm New Password" type="password" value={pwForm.confirm}
              onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))} placeholder="Re-enter new password" />
          </div>
          <div className="flex justify-end mt-5">
            <Button type="submit" loading={pwSaving} variant="navy">
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </motion.div>
  )
}

