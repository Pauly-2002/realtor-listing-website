import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useAuth } from './context/AuthContext'

import Home from './pages/public/Home'
import Listings from './pages/public/Listings'
import ListingDetail from './pages/public/ListingDetail'
import About from './pages/public/About'
import Team from './pages/public/Team'
import Contact from './pages/public/Contact'
import BlogList from './pages/public/BlogList'
import BlogDetail from './pages/public/BlogDetail'
import NotFound from './pages/public/NotFound'

import Login from './pages/admin/Login'
import Dashboard from './pages/admin/Dashboard'
import ManageListings from './pages/admin/ManageListings'
import AddListing from './pages/admin/AddListing'
import EditListing from './pages/admin/EditListing'
import ManageTeam from './pages/admin/ManageTeam'
import Profile from './pages/admin/Profile'
import Contacts from './pages/admin/Contacts'
import BlogManager from './pages/admin/BlogManager'

import Sidebar from './components/admin/Sidebar'
import LoadingSpinner from './components/ui/LoadingSpinner'
import LeadCapturePopup from './components/public/LeadCapturePopup'

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner size="lg" /></div>
  if (!user) return <Navigate to="/admin/login" replace />
  if (adminOnly && profile?.role !== 'admin') return <Navigate to="/admin/dashboard" replace />
  return children
}

function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 min-w-0 overflow-auto pt-14 lg:pt-0">
        {children}
      </main>
    </div>
  )
}

export default function App() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')
  return (
    <>
      {!isAdminRoute && <LeadCapturePopup />}
      <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/team" element={<Team />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/blog" element={<BlogList />} />
        <Route path="/blog/:slug" element={<BlogDetail />} />

        {/* Admin Auth */}
        <Route path="/admin/login" element={<Login />} />

        {/* Admin Protected */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute><AdminLayout><Dashboard /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/admin/listings" element={
          <ProtectedRoute><AdminLayout><ManageListings /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/admin/listings/new" element={
          <ProtectedRoute><AdminLayout><AddListing /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/admin/listings/:id/edit" element={
          <ProtectedRoute><AdminLayout><EditListing /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/admin/team" element={
          <ProtectedRoute adminOnly><AdminLayout><ManageTeam /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/admin/contacts" element={
          <ProtectedRoute adminOnly><AdminLayout><Contacts /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/admin/blog" element={
          <ProtectedRoute adminOnly><AdminLayout><BlogManager /></AdminLayout></ProtectedRoute>
        } />
        <Route path="/admin/profile" element={
          <ProtectedRoute><AdminLayout><Profile /></AdminLayout></ProtectedRoute>
        } />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
    </>
  )
}
