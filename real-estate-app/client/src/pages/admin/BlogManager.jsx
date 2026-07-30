import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import axios from 'axios'
import { Plus, Pencil, Newspaper } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

export default function BlogManager() {
  const [posts, setPosts] = useState([])
  const [form, setForm] = useState({ title: '', excerpt: '', content: '', author: 'EstateHub Team', featured: false })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const loadPosts = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/blogs`)
      setPosts(data)
    } catch {
      toast.error('Could not load blog posts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPosts()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.excerpt || !form.content) {
      toast.error('Please fill in the title, excerpt, and content')
      return
    }

    setSaving(true)
    try {
      await axios.post(`${API_URL}/api/blogs`, form)
      toast.success('Blog post created')
      setForm({ title: '', excerpt: '', content: '', author: 'EstateHub Team', featured: false })
      await loadPosts()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create blog post')
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Blog Management</h1>
          <p className="text-gray-500 text-sm mt-1">Create posts that will appear on the public blog page.</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-2 text-navy font-bold mb-4">
            <Newspaper size={18} />
            <span>Recent Posts</span>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => <div key={i} className="h-20 rounded-xl bg-gray-100 animate-pulse" />)}
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 p-6 text-center text-gray-500">
              No posts yet.
            </div>
          ) : (
            <div className="space-y-3">
              {posts.map((post) => (
                <div key={post.id} className="rounded-2xl border border-gray-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-navy">{post.title}</p>
                      <p className="text-sm text-gray-500">{post.excerpt}</p>
                    </div>
                    {post.featured && <span className="text-xs font-semibold text-primary">Featured</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-2 text-navy font-bold mb-4">
            <Plus size={18} />
            <span>Create New Post</span>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" placeholder="Post title" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Excerpt</label>
              <input value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className="input-field" placeholder="Short summary" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Author</label>
              <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="input-field" placeholder="Author name" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Content</label>
              <textarea rows={8} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="input-field resize-none" placeholder="Write your blog content here" />
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
              Feature this post
            </label>
            <button type="submit" disabled={saving} className="btn-primary w-full justify-center">
              {saving ? 'Saving...' : 'Publish Blog Post'}
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  )
}
