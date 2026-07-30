import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Navbar from '../../components/public/Navbar'
import Footer from '../../components/public/Footer'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

export default function BlogDetail() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API_URL}/api/blogs/${slug}`)
      .then(({ data }) => setPost(data))
      .catch(() => setPost(null))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <section className="pt-28 pb-20">
          <div className="max-w-4xl mx-auto px-4">
            <div className="h-8 w-32 rounded-full bg-gray-200 animate-pulse" />
            <div className="h-12 w-full mt-4 rounded-xl bg-gray-200 animate-pulse" />
            <div className="h-5 w-3/4 mt-3 rounded-xl bg-gray-200 animate-pulse" />
          </div>
        </section>
        <Footer />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <section className="pt-28 pb-20">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-3xl font-extrabold text-navy">Blog post not found</h1>
            <p className="text-gray-600 mt-3">The post you are looking for no longer exists.</p>
            <Link to="/blog" className="btn-primary mt-6 inline-flex">Back to Blog</Link>
          </div>
        </section>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <section className="pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/blog" className="text-primary font-semibold hover:underline">← Back to all posts</Link>
          <h1 className="text-4xl font-extrabold text-navy mt-6">{post.title}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mt-4">
            <span>{new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            <span>•</span>
            <span>By {post.author}</span>
          </div>
          <article className="prose prose-lg max-w-none mt-8 bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
            <p className="text-gray-700 leading-8">{post.content}</p>
          </article>
        </div>
      </section>
      <Footer />
    </div>
  )
}
