import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { NAVIGATE_EVENT } from './lib/actions'
import { Home } from './pages/Home'
import { AmbassadorPage } from './pages/AmbassadorPage'
import { LoginPage } from './pages/LoginPage'
import { AmbassadorDashboard } from './pages/AmbassadorDashboard'
import { StudentDashboard } from './pages/StudentDashboard'
import { AdminDashboard } from './pages/AdminDashboard'
import {
  AboutPage,
  CommunityPage,
  ContactPage,
  EventsPage,
  OpportunitiesPage,
  PartnershipsPage,
} from './pages/SectionPages'
import { Privacy, Terms } from './pages/Legal'
import { AmbassadorTermsPage } from './pages/AmbassadorTermsPage'
import { OnboardingDashboard } from './pages/OnboardingDashboard'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onNavigate = (e) => {
      const path = e.detail?.path
      if (path) navigate(path)
    }
    window.addEventListener(NAVIGATE_EVENT, onNavigate)
    return () => window.removeEventListener(NAVIGATE_EVENT, onNavigate)
  }, [navigate])

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60)
        return
      }
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])

  return null
}

function DashboardRedirect() {
  const { profile, loading } = useAuth()
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950 text-sm text-ink-300">
        Loading dashboard...
      </div>
    )
  }
  if (!profile) return <Navigate to="/login" replace />
  if (profile.role === 'admin') return <Navigate to="/dashboard/admin" replace />
  return <Navigate to="/dashboard/student" replace />
}

function ProtectedRoute({ allowedRoles, children }) {
  const { profile, loading, isSupabaseConfigured } = useAuth()
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950 text-sm text-ink-300">
        Loading...
      </div>
    )
  }
  if (!profile) return <Navigate to="/login" replace />
  // In live Supabase mode, enforce role restriction strictly
  if (isSupabaseConfigured && allowedRoles && !allowedRoles.includes(profile.role)) {
    return <Navigate to="/dashboard" replace />
  }
  return children
}

function AppLayout() {
  const { pathname } = useLocation()
  const isDashboard = pathname.startsWith('/dashboard') || pathname.startsWith('/onboarding')

  return (
    <>
      <ScrollManager />
      {!isDashboard && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/opportunities" element={<OpportunitiesPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/ambassador" element={<AmbassadorPage />} />
        <Route path="/ambassador-terms" element={<AmbassadorTermsPage />} />
        <Route path="/onboarding" element={<OnboardingDashboard />} />
        <Route path="/partnerships" element={<PartnershipsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardRedirect />} />
        <Route
          path="/dashboard/ambassador"
          element={
            <ProtectedRoute allowedRoles={['ambassador', 'admin']}>
              <AmbassadorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/student"
          element={
            <ProtectedRoute allowedRoles={['student', 'ambassador', 'admin']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/ambassadors"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard initialMode="ambassadors" />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Home />} />
      </Routes>
      {!isDashboard && <Footer />}
    </>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <AppLayout />
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  )
}
