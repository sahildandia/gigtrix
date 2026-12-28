import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { fetchProfileById, fetchProfiles } from '../lib/dataService'

const AuthContext = createContext(null)
const DEMO_USER_KEY = 'gigtrix_demo_session_user_id'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadSupabaseProfile = useCallback(async (authUser) => {
    if (!authUser) {
      setProfile(null)
      return null
    }
    try {
      const p = await fetchProfileById(authUser.id)
      setProfile(p)
      return p
    } catch {
      setProfile(null)
      return null
    }
  }, [])

  useEffect(() => {
    let mounted = true

    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(async ({ data }) => {
        if (!mounted) return
        const authUser = data?.session?.user || null
        setUser(authUser)
        await loadSupabaseProfile(authUser)
        if (mounted) setLoading(false)
      })

      const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!mounted) return
        const authUser = session?.user || null
        setUser(authUser)
        await loadSupabaseProfile(authUser)
      })

      return () => {
        mounted = false
        sub?.subscription?.unsubscribe()
      }
    }

    // Demo mode session restore
    const savedId = localStorage.getItem(DEMO_USER_KEY)
    if (savedId) {
      fetchProfileById(savedId)
        .then((p) => {
          if (!mounted) return
          if (p) {
            setUser({ id: p.id, email: p.email })
            setProfile(p)
          }
        })
        .finally(() => {
          if (mounted) setLoading(false)
        })
    } else {
      setLoading(false)
    }

    return () => {
      mounted = false
    }
  }, [loadSupabaseProfile])

  const refreshProfile = useCallback(async () => {
    const id = user?.id || profile?.id
    if (!id) return null
    const fresh = await fetchProfileById(id)
    setProfile(fresh)
    return fresh
  }, [user, profile])

  const signIn = async ({ email, password }) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      const p = await loadSupabaseProfile(data.user)
      return { user: data.user, profile: p }
    }
    const all = await fetchProfiles()
    const match = all.find((p) => p.email.toLowerCase() === email.trim().toLowerCase())
    if (!match) {
      throw new Error('No demo account found with that email. Use one of the quick demo buttons below.')
    }
    localStorage.setItem(DEMO_USER_KEY, match.id)
    setUser({ id: match.id, email: match.email })
    setProfile(match)
    return { user: { id: match.id, email: match.email }, profile: match }
  }

  const signUp = async ({ email, password, fullName, college, year, whatsapp, referredBy }) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            college,
            year,
            whatsapp: whatsapp || '',
            referred_by: referredBy || '',
          },
        },
      })
      if (error) throw error
      const p = data.user ? await loadSupabaseProfile(data.user) : null
      return { user: data.user, profile: p, needsConfirmation: !data.session }
    }
    // Demo mode signup creates a local student profile
    const newProfile = {
      id: `stu-${Date.now()}`,
      email: email.trim(),
      full_name: fullName.trim() || 'Student Member',
      role: 'student',
      college: college.trim() || 'Campus Partner',
      year: year || '1st Year',
      whatsapp: whatsapp || '',
      avatar_url: '',
      referral_code: `GT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      referred_by: referredBy || '',
      points: 0,
      skills: [],
      projects: [],
      badges: ['New Member'],
      bio: '',
      linkedin_url: '',
      github_url: '',
      is_active: true,
      created_at: new Date().toISOString().slice(0, 10),
    }
    const raw = localStorage.getItem('gigtrix_demo_db_v1')
    const db = raw ? JSON.parse(raw) : null
    if (db) {
      db.profiles.push(newProfile)
      localStorage.setItem('gigtrix_demo_db_v1', JSON.stringify(db))
    }
    localStorage.setItem(DEMO_USER_KEY, newProfile.id)
    setUser({ id: newProfile.id, email: newProfile.email })
    setProfile(newProfile)
    return { user: { id: newProfile.id, email: newProfile.email }, profile: newProfile, needsConfirmation: false }
  }

  const demoSignInAsRole = async (role) => {
    const all = await fetchProfiles()
    const match = all.find((p) => p.role === role)
    if (!match) throw new Error(`No demo ${role} profile available`)
    localStorage.setItem(DEMO_USER_KEY, match.id)
    setUser({ id: match.id, email: match.email })
    setProfile(match)
    return match
  }

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    }
    localStorage.removeItem(DEMO_USER_KEY)
    setUser(null)
    setProfile(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isSupabaseConfigured,
        signIn,
        signUp,
        signOut,
        refreshProfile,
        demoSignInAsRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
