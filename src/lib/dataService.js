import { INITIAL_DEMO_STATE } from '../data/dashboardMock'
import { expireOverdueApplications } from './onboardingDeadline'
import { isSupabaseConfigured, supabase } from './supabase'

const STORAGE_KEY = 'gigtrix_demo_db_v1'

function loadDemoDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore storage errors
  }
  const fresh = structuredClone(INITIAL_DEMO_STATE)
  saveDemoDB(fresh)
  return fresh
}

function saveDemoDB(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // ignore storage errors
  }
}

export function resetDemoDB() {
  const fresh = structuredClone(INITIAL_DEMO_STATE)
  saveDemoDB(fresh)
  return fresh
}

const genId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
const genCode = (prefix = 'GT') => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`

/* =========================================================================
   PROFILES
   ========================================================================= */
export async function fetchProfiles() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('profiles').select('*').order('points', { ascending: false })
    if (error) throw error
    return data || []
  }
  const db = loadDemoDB()
  return [...db.profiles].sort((a, b) => (b.points || 0) - (a.points || 0))
}

export async function fetchProfileById(id) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle()
    if (error) throw error
    return data
  }
  const db = loadDemoDB()
  return db.profiles.find((p) => p.id === id) || null
}

export async function updateProfile(id, updates) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  }
  const db = loadDemoDB()
  const idx = db.profiles.findIndex((p) => p.id === id)
  if (idx === -1) throw new Error('Profile not found')
  db.profiles[idx] = { ...db.profiles[idx], ...updates }
  saveDemoDB(db)
  return db.profiles[idx]
}

export async function adjustUserPoints(userId, delta) {
  const profile = await fetchProfileById(userId)
  if (!profile) return null
  const nextPoints = Math.max(0, (profile.points || 0) + Number(delta || 0))
  return updateProfile(userId, { points: nextPoints })
}

export async function removeAmbassador(userId) {
  return updateProfile(userId, { role: 'student', is_active: true })
}

/* =========================================================================
   FILE UPLOAD (Storage: avatars / proofs)
   ========================================================================= */
export async function uploadAsset(bucket, userId, file) {
  if (!file) return ''
  if (isSupabaseConfigured) {
    const ext = file.name.split('.').pop() || 'png'
    const path = `${userId}/${Date.now()}.${ext}`
    const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true })
    if (error) throw error
    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return data?.publicUrl || ''
  }
  // Demo fallback: convert small images/files to data URL
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => resolve('')
    reader.readAsDataURL(file)
  })
}

/* =========================================================================
   AMBASSADOR APPLICATIONS
   ========================================================================= */
export async function fetchApplications() {
  if (isSupabaseConfigured) {
    await expireOverdueApplications()
    const { data, error } = await supabase
      .from('ambassador_applications')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  }
  return loadDemoDB().applications
}

export async function reviewApplication(appId, status, adminId) {
  const now = new Date().toISOString()
  if (isSupabaseConfigured) {
    const { data: app, error } = await supabase
      .from('ambassador_applications')
      .update({ status, reviewed_by: adminId || null, reviewed_at: now })
      .eq('id', appId)
      .select()
      .single()
    if (error) throw error
    if (status === 'approved' && app.user_id) {
      const applicant = await fetchProfileById(app.user_id)
      // Never downgrade an admin account when approving an ambassador application
      if (applicant && applicant.role !== 'admin') {
        await updateProfile(app.user_id, {
          role: 'ambassador',
          referral_code: applicant.referral_code || genCode('GT'),
        })
      }
    }
    return app
  }
  const db = loadDemoDB()
  const idx = db.applications.findIndex((a) => a.id === appId)
  if (idx === -1) throw new Error('Application not found')
  const app = { ...db.applications[idx], status, reviewed_at: now }
  db.applications[idx] = app
  if (status === 'approved') {
    const existing = db.profiles.find((p) => p.email.toLowerCase() === app.email.toLowerCase())
    if (existing) {
      existing.role = 'ambassador'
      existing.referral_code = existing.referral_code || genCode('GT')
    } else {
      db.profiles.push({
        id: genId('amb'),
        email: app.email,
        full_name: app.full_name,
        role: 'ambassador',
        college: app.college,
        year: app.year,
        avatar_url: '',
        referral_code: genCode('GT'),
        referred_by: '',
        points: 0,
        skills: [],
        projects: [],
        badges: ['New Ambassador'],
        bio: app.motivation || '',
        linkedin_url: app.linkedin_url || '',
        github_url: '',
        is_active: true,
        created_at: now,
      })
    }
  }
  saveDemoDB(db)
  return app
}

/* =========================================================================
   REFERRALS
   ========================================================================= */
export async function fetchReferrals(ambassadorId = null) {
  if (isSupabaseConfigured) {
    let q = supabase.from('referrals').select('*').order('created_at', { ascending: false })
    if (ambassadorId) q = q.eq('ambassador_id', ambassadorId)
    const { data, error } = await q
    if (error) throw error
    return data || []
  }
  const all = loadDemoDB().referrals
  return ambassadorId ? all.filter((r) => r.ambassador_id === ambassadorId) : all
}

export async function addReferral(payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('referrals').insert(payload).select().single()
    if (error) throw error
    return data
  }
  const db = loadDemoDB()
  const item = { id: genId('ref'), status: 'pending', flag_reason: '', points_awarded: 0, created_at: new Date().toISOString(), ...payload }
  db.referrals.unshift(item)
  saveDemoDB(db)
  return item
}

export async function updateReferralStatus(refId, status, flagReason = '', pointsAwarded = 50) {
  if (isSupabaseConfigured) {
    const { data: prev } = await supabase.from('referrals').select('*').eq('id', refId).single()
    const award = status === 'verified' ? pointsAwarded : 0
    const { data, error } = await supabase
      .from('referrals')
      .update({ status, flag_reason: flagReason, points_awarded: award })
      .eq('id', refId)
      .select()
      .single()
    if (error) throw error
    const delta = award - (prev?.points_awarded || 0)
    if (delta !== 0 && data.ambassador_id) {
      await adjustUserPoints(data.ambassador_id, delta)
    }
    return data
  }
  const db = loadDemoDB()
  const idx = db.referrals.findIndex((r) => r.id === refId)
  if (idx === -1) throw new Error('Referral not found')
  const prev = db.referrals[idx]
  const award = status === 'verified' ? pointsAwarded : 0
  db.referrals[idx] = { ...prev, status, flag_reason: flagReason, points_awarded: award }
  const delta = award - (prev.points_awarded || 0)
  if (delta !== 0) {
    const p = db.profiles.find((u) => u.id === prev.ambassador_id)
    if (p) p.points = Math.max(0, (p.points || 0) + delta)
  }
  saveDemoDB(db)
  return db.referrals[idx]
}

export async function deleteReferral(refId) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('referrals').delete().eq('id', refId)
    if (error) throw error
    return
  }
  const db = loadDemoDB()
  db.referrals = db.referrals.filter((r) => r.id !== refId)
  saveDemoDB(db)
}

/* =========================================================================
   TASKS & SUBMISSIONS
   ========================================================================= */
export async function fetchTasks() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('tasks').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  }
  return loadDemoDB().tasks
}

export async function createTask(payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('tasks').insert(payload).select().single()
    if (error) throw error
    return data
  }
  const db = loadDemoDB()
  const item = { id: genId('task'), is_active: true, created_at: new Date().toISOString(), ...payload }
  db.tasks.unshift(item)
  saveDemoDB(db)
  return item
}

export async function deleteTask(taskId) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('tasks').delete().eq('id', taskId)
    if (error) throw error
    return
  }
  const db = loadDemoDB()
  db.tasks = db.tasks.filter((t) => t.id !== taskId)
  db.submissions = db.submissions.filter((s) => s.task_id !== taskId)
  saveDemoDB(db)
}

export async function fetchSubmissions(ambassadorId = null) {
  if (isSupabaseConfigured) {
    let q = supabase.from('submissions').select('*').order('created_at', { ascending: false })
    if (ambassadorId) q = q.eq('ambassador_id', ambassadorId)
    const { data, error } = await q
    if (error) throw error
    return data || []
  }
  const all = loadDemoDB().submissions
  return ambassadorId ? all.filter((s) => s.ambassador_id === ambassadorId) : all
}

export async function submitTaskProof(payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('submissions')
      .insert({ ...payload, status: 'pending', points_awarded: 0 })
      .select()
      .single()
    if (error) throw error
    return data
  }
  const db = loadDemoDB()
  const item = {
    id: genId('sub'),
    status: 'pending',
    admin_note: '',
    points_awarded: 0,
    created_at: new Date().toISOString(),
    ...payload,
  }
  db.submissions.unshift(item)
  saveDemoDB(db)
  return item
}

export async function reviewSubmission(subId, status, adminNote = '', pointsToAward = 0, adminId = null) {
  const now = new Date().toISOString()
  if (isSupabaseConfigured) {
    const { data: prev } = await supabase.from('submissions').select('*').eq('id', subId).single()
    const award = status === 'approved' ? Number(pointsToAward || 0) : 0
    const { data, error } = await supabase
      .from('submissions')
      .update({ status, admin_note: adminNote, points_awarded: award, reviewed_by: adminId, reviewed_at: now })
      .eq('id', subId)
      .select()
      .single()
    if (error) throw error
    const delta = award - (prev?.points_awarded || 0)
    if (delta !== 0 && data.ambassador_id) {
      await adjustUserPoints(data.ambassador_id, delta)
    }
    return data
  }
  const db = loadDemoDB()
  const idx = db.submissions.findIndex((s) => s.id === subId)
  if (idx === -1) throw new Error('Submission not found')
  const prev = db.submissions[idx]
  const award = status === 'approved' ? Number(pointsToAward || 0) : 0
  db.submissions[idx] = { ...prev, status, admin_note: adminNote, points_awarded: award, reviewed_at: now }
  const delta = award - (prev.points_awarded || 0)
  if (delta !== 0) {
    const p = db.profiles.find((u) => u.id === prev.ambassador_id)
    if (p) p.points = Math.max(0, (p.points || 0) + delta)
  }
  saveDemoDB(db)
  return db.submissions[idx]
}

/* =========================================================================
   OPPORTUNITIES & SAVED
   ========================================================================= */
export async function fetchOpportunities() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('opportunities').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  }
  return loadDemoDB().opportunities
}

export async function createOpportunity(payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('opportunities').insert(payload).select().single()
    if (error) throw error
    return data
  }
  const db = loadDemoDB()
  const item = { id: genId('opp'), is_featured: false, ...payload }
  db.opportunities.unshift(item)
  saveDemoDB(db)
  return item
}

export async function updateOpportunity(id, payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('opportunities').update(payload).eq('id', id).select().single()
    if (error) throw error
    return data
  }
  const db = loadDemoDB()
  const idx = db.opportunities.findIndex((o) => o.id === id)
  if (idx === -1) throw new Error('Opportunity not found')
  db.opportunities[idx] = { ...db.opportunities[idx], ...payload }
  saveDemoDB(db)
  return db.opportunities[idx]
}

export async function deleteOpportunity(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('opportunities').delete().eq('id', id)
    if (error) throw error
    return
  }
  const db = loadDemoDB()
  db.opportunities = db.opportunities.filter((o) => o.id !== id)
  db.saved_opportunities = db.saved_opportunities.filter((s) => s.opportunity_id !== id)
  saveDemoDB(db)
}

export async function fetchSavedOpportunityIds(userId) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('saved_opportunities')
      .select('opportunity_id')
      .eq('user_id', userId)
    if (error) throw error
    return (data || []).map((r) => r.opportunity_id)
  }
  return loadDemoDB()
    .saved_opportunities.filter((s) => s.user_id === userId)
    .map((s) => s.opportunity_id)
}

export async function toggleSavedOpportunity(userId, oppId, isCurrentlySaved) {
  if (isSupabaseConfigured) {
    if (isCurrentlySaved) {
      const { error } = await supabase
        .from('saved_opportunities')
        .delete()
        .eq('user_id', userId)
        .eq('opportunity_id', oppId)
      if (error) throw error
    } else {
      const { error } = await supabase
        .from('saved_opportunities')
        .insert({ user_id: userId, opportunity_id: oppId })
      if (error) throw error
    }
    return !isCurrentlySaved
  }
  const db = loadDemoDB()
  if (isCurrentlySaved) {
    db.saved_opportunities = db.saved_opportunities.filter(
      (s) => !(s.user_id === userId && s.opportunity_id === oppId),
    )
  } else {
    db.saved_opportunities.push({ id: genId('save'), user_id: userId, opportunity_id: oppId })
  }
  saveDemoDB(db)
  return !isCurrentlySaved
}

/* =========================================================================
   ANNOUNCEMENTS
   ========================================================================= */
export async function fetchAnnouncements(audienceFilter = null) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    const rows = data || []
    return audienceFilter ? rows.filter((a) => a.audience === 'all' || a.audience === audienceFilter) : rows
  }
  const rows = loadDemoDB().announcements
  return audienceFilter ? rows.filter((a) => a.audience === 'all' || a.audience === audienceFilter) : rows
}

export async function createAnnouncement(payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('announcements').insert(payload).select().single()
    if (error) throw error
    return data
  }
  const db = loadDemoDB()
  const item = { id: genId('ann'), created_at: new Date().toISOString(), ...payload }
  db.announcements.unshift(item)
  saveDemoDB(db)
  return item
}

export async function deleteAnnouncement(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('announcements').delete().eq('id', id)
    if (error) throw error
    return
  }
  const db = loadDemoDB()
  db.announcements = db.announcements.filter((a) => a.id !== id)
  saveDemoDB(db)
}

/* =========================================================================
   CERTIFICATES
   ========================================================================= */
export async function fetchCertificates(userId = null) {
  if (isSupabaseConfigured) {
    let q = supabase.from('certificates').select('*').order('issue_date', { ascending: false })
    if (userId) q = q.eq('user_id', userId)
    const { data, error } = await q
    if (error) throw error
    return data || []
  }
  const rows = loadDemoDB().certificates
  return userId ? rows.filter((c) => c.user_id === userId) : rows
}

export async function issueCertificate(payload) {
  const certCode = payload.certificate_code || `GT-CERT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  const row = {
    ...payload,
    certificate_code: certCode,
    issue_date: payload.issue_date || new Date().toISOString().slice(0, 10),
  }
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('certificates').insert(row).select().single()
    if (error) throw error
    return data
  }
  const db = loadDemoDB()
  const item = { id: genId('cert'), ...row }
  db.certificates.unshift(item)
  saveDemoDB(db)
  return item
}

/* =========================================================================
   REWARDS
   ========================================================================= */
export async function fetchRewards() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('rewards').select('*').order('points_required', { ascending: true })
    if (error) throw error
    return data || []
  }
  return [...loadDemoDB().rewards].sort((a, b) => a.points_required - b.points_required)
}

/* =========================================================================
   CONTACT INQUIRIES
   ========================================================================= */
export async function fetchContactInquiries() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('contact_inquiries')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  }
  return []
}

export async function deleteContactInquiry(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('contact_inquiries').delete().eq('id', id)
    if (error) throw error
    return true
  }
  return false
}
