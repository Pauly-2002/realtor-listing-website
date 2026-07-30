import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../components/public/Navbar'
import Footer from '../../components/public/Footer'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

export default function BlogList() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API_URL}/api/blogs`)
      .then(({ data }) => setPosts(data))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <section className="pt-28 pb-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-primary font-semibold uppercase tracking-[0.3em] text-sm">Blog</p>
            <h1 className="text-4xl font-extrabold text-navy mt-3">Insights for buyers, sellers, and investors</h1>
            <p className="text-gray-600 mt-4">Stay up to date with neighborhood trends, home tips, and real estate guidance from EstateHub.</p>
          </div>

          {loading ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {[1, 2].map((i) => <div key={i} className="h-48 rounded-2xl bg-gray-200 animate-pulse" />)}
            </div>
          ) : posts.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
              No blog posts yet. Check back soon.
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {posts.map((post) => (
                <motion.article
                  key={post.id}
                  whileHover={{ y: -4 }}
                  className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>{new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      {post.featured && <span className="text-primary font-semibold">Featured</span>}
                    </div>
                    <h2 className="mt-3 text-2xl font-extrabold text-navy">{post.title}</h2>
                    <p className="mt-3 text-gray-600">{post.excerpt}</p>
                    <Link to={`/blog/${post.slug}`} className="mt-5 inline-flex items-center gap-2 font-semibold text-primary hover:gap-3 transition-all">
                      Read more <span aria-hidden>→</span>
                    </Link>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  )
}
