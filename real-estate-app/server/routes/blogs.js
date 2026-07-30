const express = require('express')
const fs = require('fs')
const path = require('path')
const router = express.Router()

const blogsPath = path.join(__dirname, '..', 'data', 'blogs.json')

const readBlogs = () => {
  const data = fs.readFileSync(blogsPath, 'utf8')
  return JSON.parse(data)
}

const writeBlogs = (blogs) => {
  fs.writeFileSync(blogsPath, JSON.stringify(blogs, null, 2))
}

router.get('/', (req, res) => {
  try {
    const blogs = readBlogs()
    res.json(blogs)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.get('/:slug', (req, res) => {
  try {
    const blogs = readBlogs()
    const blog = blogs.find((item) => item.slug === req.params.slug)
    if (!blog) return res.status(404).json({ error: 'Blog not found' })
    res.json(blog)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/', (req, res) => {
  try {
    const blogs = readBlogs()
    const { title, excerpt, content, author = 'EstateHub Team', featured = false } = req.body

    if (!title || !excerpt || !content) {
      return res.status(400).json({ error: 'Title, excerpt, and content are required' })
    }

    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

    const newBlog = {
      id: `blog-${Date.now()}`,
      title,
      slug,
      excerpt,
      content,
      author,
      created_at: new Date().toISOString(),
      featured
    }

    blogs.unshift(newBlog)
    writeBlogs(blogs)
    res.status(201).json(newBlog)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
