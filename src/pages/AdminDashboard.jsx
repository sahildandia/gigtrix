import { useCallback, useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Bell,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileBadge2,
  FileSpreadsheet,
  Flag,
  ImagePlus,
  LayoutDashboard,
  LoaderCircle,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
  Trophy,
  UserCheck,
  UserMinus,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  adjustUserPoints,
  createAnnouncement,
  createOpportunity,
  createTask,
  deleteAnnouncement,
  deleteContactInquiry,
  deleteOpportunity,
  deleteReferral,
  deleteTask,
  fetchAnnouncements,
  fetchApplications,
  fetchCertificates,
  fetchContactInquiries,
  fetchOpportunities,
  fetchProfiles,
  fetchReferrals,
  fetchSubmissions,
  fetchTasks,
  issueCertificate,
  removeAmbassador,
  reviewApplication,
  reviewSubmission,
  updateOpportunity,
  updateReferralStatus,
  uploadAsset,
} from '../lib/dataService'
import { DashboardShell } from '../components/dashboard/DashboardShell'
import { AdminAmbassadorInspector } from '../components/dashboard/AdminAmbassadorInspector'
import { AdminStudentInspector } from '../components/dashboard/AdminStudentInspector'
import { getDeadlineStatus } from '../lib/onboardingDeadline'
import { CertificateModal } from '../components/dashboard/CertificateModal'
import { EmptyState, StatCard, StatusBadge } from '../components/dashboard/StatusBadge'
import { Button } from '../components/ui/Button'

export function AdminDashboard({ initialMode = 'students' }) {
  const { profile } = useAuth()
  const [adminMode, setAdminMode] = useState(initialMode) // 'students' | 'ambassadors'
  const [activeTab, setActiveTab] = useState(initialMode === 'ambassadors' ? 'ambassadors' : 'summary')
  const [profiles, setProfiles] = useState([])
  const [applications, setApplications] = useState([])
  const [referrals, setReferrals] = useState([])
  const [tasks, setTasks] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [opportunities, setOpportunities] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [certificates, setCertificates] = useState([])
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState('')
  const [previewCert, setPreviewCert] = useState(null)
  const [selectedAppId, setSelectedAppId] = useState(null)

  // Task form
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDesc, setTaskDesc] = useState('')
  const [taskWeek, setTaskWeek] = useState('Week 4')
  const [taskPoints, setTaskPoints] = useState(50)
  const [taskDeadline, setTaskDeadline] = useState('')

  // Opportunity form
  const [editingOppId, setEditingOppId] = useState(null)
  const [uploadingBanner, setUploadingBanner] = useState(false)
  const [oppForm, setOppForm] = useState({
    title: '',
    organization: '',
    category: 'internship',
    mode: 'Online',
    stipend_or_prize: '',
    deadline: '',
    apply_url: '',
    banner_url: '',
    description: '',
    tags: '',
  })

  // Certificate form
  const [certUserId, setCertUserId] = useState('')
  const [certRecipient, setCertRecipient] = useState('')
  const [certTitle, setCertTitle] = useState('Official Campus Ambassador — 2027–28')
  const [certCategory, setCertCategory] = useState('Ambassador')

  // Announcement form
  const [annTitle, setAnnTitle] = useState('')
  const [annBody, setAnnBody] = useState('')
  const [annAudience, setAnnAudience] = useState('all')
  const [annPriority, setAnnPriority] = useState('normal')

  const notify = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3200)
  }

  useEffect(() => {
    setAdminMode(initialMode)
    setActiveTab(initialMode === 'ambassadors' ? 'ambassadors' : 'summary')
  }, [initialMode])

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const results = await Promise.allSettled([
        fetchProfiles(),
        fetchApplications(),
        fetchReferrals(),
        fetchTasks(),
        fetchSubmissions(),
        fetchOpportunities(),
        fetchAnnouncements(),
        fetchCertificates(),
        fetchContactInquiries(),
      ])
      const [p, a, r, t, s, o, ann, c, inq] = results
      if (p.status === 'fulfilled') setProfiles(p.value)
      if (a.status === 'fulfilled') setApplications(a.value)
      if (r.status === 'fulfilled') setReferrals(r.value)
      if (t.status === 'fulfilled') setTasks(t.value)
      if (s.status === 'fulfilled') setSubmissions(s.value)
      if (o.status === 'fulfilled') setOpportunities(o.value)
      if (ann.status === 'fulfilled') setAnnouncements(ann.value)
      if (c.status === 'fulfilled') setCertificates(c.value)
      if (inq.status === 'fulfilled') setInquiries(inq.value)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const students = useMemo(() => profiles.filter((p) => p.role === 'student'), [profiles])
  const ambassadors = useMemo(
    () => profiles.filter((p) => p.role === 'ambassador').sort((a, b) => (b.points || 0) - (a.points || 0)),
    [profiles],
  )
  const pendingApps = applications.filter((a) => a.status === 'pending')
  const pendingSubs = submissions.filter((s) => s.status === 'pending')
  const pendingApprovals = pendingApps.length + pendingSubs.length

  // Duplicate email detection across referrals
  const duplicateEmails = useMemo(() => {
    const counts = {}
    referrals.forEach((r) => {
      const e = String(r.referred_email || '').trim().toLowerCase()
      if (!e) return
      counts[e] = (counts[e] || 0) + 1
    })
    return new Set(Object.keys(counts).filter((e) => counts[e] > 1))
  }, [referrals])

  // College-wise aggregation
  const collegeReports = useMemo(() => {
    const map = new Map()
    const ensure = (college) => {
      const key = (college || 'Unspecified').trim()
      if (!map.has(key)) {
        map.set(key, { college: key, students: 0, ambassadors: 0, verifiedRefs: 0, pendingRefs: 0, flaggedRefs: 0, totalPoints: 0 })
      }
      return map.get(key)
    }
    profiles.forEach((p) => {
      const row = ensure(p.college)
      if (p.role === 'student') row.students += 1
      if (p.role === 'ambassador') row.ambassadors += 1
      row.totalPoints += Number(p.points || 0)
    })
    referrals.forEach((r) => {
      const row = ensure(r.college)
      if (r.status === 'verified') row.verifiedRefs += 1
      else if (r.status === 'flagged') row.flaggedRefs += 1
      else if (r.status === 'pending') row.pendingRefs += 1
    })
    return Array.from(map.values()).sort((a, b) => b.totalPoints - a.totalPoints)
  }, [profiles, referrals])

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new()
    const reportSheet = XLSX.utils.json_to_sheet(
      collegeReports.map((c) => ({
        College: c.college,
        Students: c.students,
        Ambassadors: c.ambassadors,
        'Verified Referrals': c.verifiedRefs,
        'Pending Referrals': c.pendingRefs,
        'Flagged/Fake Referrals': c.flaggedRefs,
        'Total GigBits': c.totalPoints,
      })),
    )
    const ambSheet = XLSX.utils.json_to_sheet(
      ambassadors.map((a, i) => ({
        Rank: i + 1,
        Name: a.full_name,
        Email: a.email,
        College: a.college,
        Year: a.year,
        'Referral Code': a.referral_code,
        GigBits: a.points || 0,
      })),
    )
    const refSheet = XLSX.utils.json_to_sheet(
      referrals.map((r) => ({
        'Referred Name': r.referred_name,
        'Referred Email': r.referred_email,
        College: r.college,
        Code: r.referral_code,
        Status: r.status,
        Duplicate: duplicateEmails.has(String(r.referred_email || '').toLowerCase()) ? 'YES' : 'NO',
        'GigBits Awarded': r.points_awarded || 0,
      })),
    )
    XLSX.utils.book_append_sheet(wb, reportSheet, 'College Report')
    XLSX.utils.book_append_sheet(wb, ambSheet, 'Ambassadors')
    XLSX.utils.book_append_sheet(wb, refSheet, 'Referrals')
    XLSX.writeFile(wb, `gigtrix-report-${new Date().toISOString().slice(0, 10)}.xlsx`)
    notify('Excel report downloaded!')
  }

  /* ---- Handlers ---- */
  const handleAppDecision = async (appId, status) => {
    await reviewApplication(appId, status, profile?.id)
    await loadAll()
    notify(`Application ${status}!`)
  }

  const handleRemoveAmbassador = async (id) => {
    await removeAmbassador(id)
    await loadAll()
    notify('Ambassador moved back to student role.')
  }

  const handleCreateTask = async (e) => {
    e.preventDefault()
    await createTask({
      title: taskTitle.trim(),
      description: taskDesc.trim(),
      week_label: taskWeek.trim(),
      points: Number(taskPoints || 0),
      deadline: taskDeadline || null,
      created_by: profile?.id || null,
    })
    setTaskTitle('')
    setTaskDesc('')
    setTaskDeadline('')
    await loadAll()
    notify('Task created!')
  }

  const handleReviewSubmission = async (sub, status) => {
    const task = tasks.find((t) => t.id === sub.task_id)
    const note =
      status === 'rejected'
        ? window.prompt('Optional rejection reason:', 'Proof unclear or incomplete.') || ''
        : 'Verified & approved!'
    await reviewSubmission(sub.id, status, note, task?.points || 0, profile?.id)
    await loadAll()
    notify(status === 'approved' ? `Approved! +${task?.points || 0} GigBits awarded.` : 'Submission rejected.')
  }

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      notify('Please select an image file (PNG, JPG, WebP).')
      return
    }
    setUploadingBanner(true)
    try {
      const url = await uploadAsset('opportunity-banners', profile?.id || 'admin', file)
      setOppForm((prev) => ({ ...prev, banner_url: url }))
      notify('Banner uploaded!')
    } catch (err) {
      notify(err?.message || 'Could not upload banner image.')
    } finally {
      setUploadingBanner(false)
    }
  }

  const handleSaveOpportunity = async (e) => {
    e.preventDefault()
    const payload = {
      title: oppForm.title.trim(),
      organization: oppForm.organization.trim(),
      category: oppForm.category,
      mode: oppForm.mode.trim(),
      stipend_or_prize: oppForm.stipend_or_prize.trim(),
      deadline: oppForm.deadline || null,
      apply_url: oppForm.apply_url.trim(),
      banner_url: oppForm.banner_url.trim(),
      description: oppForm.description.trim(),
      tags: oppForm.tags.split(',').map((t) => t.trim()).filter(Boolean),
    }
    if (editingOppId) {
      await updateOpportunity(editingOppId, payload)
      notify('Opportunity updated!')
    } else {
      await createOpportunity(payload)
      notify('Opportunity added!')
    }
    setEditingOppId(null)
    setOppForm({
      title: '',
      organization: '',
      category: 'internship',
      mode: 'Online',
      stipend_or_prize: '',
      deadline: '',
      apply_url: '',
      banner_url: '',
      description: '',
      tags: '',
    })
    await loadAll()
  }

  const handleEditOpportunity = (o) => {
    setEditingOppId(o.id)
    setOppForm({
      title: o.title || '',
      organization: o.organization || '',
      category: o.category || 'internship',
      mode: o.mode || 'Online',
      stipend_or_prize: o.stipend_or_prize || '',
      deadline: o.deadline || '',
      apply_url: o.apply_url || '',
      banner_url: o.banner_url || '',
      description: o.description || '',
      tags: (o.tags || []).join(', '),
    })
  }

  const handleIssueCert = async (e) => {
    e.preventDefault()
    const selectedProfile = profiles.find((p) => p.id === certUserId)
    const recipientName = certRecipient.trim() || selectedProfile?.full_name || 'Recipient'
    const cert = await issueCertificate({
      user_id: certUserId || null,
      recipient_name: recipientName,
      title: certTitle.trim(),
      category: certCategory,
      issued_by: profile?.id || null,
    })
    setCertRecipient('')
    await loadAll()
    setPreviewCert(cert)
    notify(`Certificate issued: ${cert.certificate_code}`)
  }

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault()
    await createAnnouncement({
      title: annTitle.trim(),
      body: annBody.trim(),
      audience: annAudience,
      priority: annPriority,
      created_by: profile?.id || null,
    })
    setAnnTitle('')
    setAnnBody('')
    await loadAll()
    notify('Announcement published!')
  }

  const switchAdminMode = (mode) => {
    setAdminMode(mode)
    setActiveTab(mode === 'ambassadors' ? 'ambassadors' : 'summary')
  }

  const studentNavItems = [
    { id: 'summary', label: 'Summary', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: Users, badge: students.length },
    { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare, badge: inquiries.length },
    { id: 'certificates', label: 'Certificates', icon: FileBadge2 },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'reports', label: 'Reports & Excel', icon: FileSpreadsheet },
  ]

  const ambassadorNavItems = [
    { id: 'ambassadors', label: 'Ambassador Overview', icon: Award, badge: ambassadors.length },
    { id: 'applications', label: 'Applications', icon: UserCheck, badge: pendingApps.length },
    { id: 'tasks', label: 'Tasks', icon: ClipboardList, badge: tasks.length },
    { id: 'submissions', label: 'Submissions', icon: CheckCircle2, badge: pendingSubs.length },
    { id: 'referrals', label: 'Referrals Check', icon: ShieldAlert, badge: duplicateEmails.size },
    { id: 'leaderboard', label: 'GigBits & Ranks', icon: Trophy },
    { id: 'certificates', label: 'Certificates', icon: FileBadge2 },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'reports', label: 'Reports & Excel', icon: FileSpreadsheet },
  ]

  const navItems = adminMode === 'ambassadors' ? ambassadorNavItems : studentNavItems

  return (
    <DashboardShell
      title={adminMode === 'ambassadors' ? 'Ambassador Admin Dashboard' : 'Student Admin Dashboard'}
      subtitle={
        adminMode === 'ambassadors'
          ? 'Manage ambassadors, applications, tasks, proofs, referrals & leaderboard'
          : 'Manage students, opportunities, banners, certificates, announcements & reports'
      }
      roleLabel={adminMode === 'ambassadors' ? 'Ambassador Admin' : 'Student Admin'}
      roleBadgeClass={
        adminMode === 'ambassadors'
          ? 'border-electric-400/30 bg-electric-500/10 text-electric-300'
          : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
      }
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onRefresh={loadAll}
      headerActions={
        <div className="flex min-w-0 items-center gap-2">
          <div className="inline-flex rounded-xl border border-white/10 bg-ink-950/80 p-1">
            <button
              type="button"
              onClick={() => switchAdminMode('students')}
              className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-[0.72rem] font-medium transition sm:px-3 sm:py-1.5 sm:text-xs ${
                adminMode === 'students'
                  ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/30'
                  : 'text-ink-400 hover:text-white'
              }`}
            >
              <span className="sm:hidden">Students</span>
              <span className="hidden sm:inline">Student Admin</span>
            </button>
            <button
              type="button"
              onClick={() => switchAdminMode('ambassadors')}
              className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-[0.72rem] font-medium transition sm:px-3 sm:py-1.5 sm:text-xs ${
                adminMode === 'ambassadors'
                  ? 'bg-electric-500/20 text-electric-200 ring-1 ring-electric-400/30'
                  : 'text-ink-400 hover:text-white'
              }`}
            >
              <span className="sm:hidden">Ambassadors</span>
              <span className="hidden sm:inline">Ambassador Admin</span>
            </button>
          </div>
          <Button
            size="sm"
            onClick={handleExportExcel}
            aria-label="Export Excel"
            className="h-9 w-9 shrink-0 p-0 sm:w-auto sm:px-4"
          >
            <FileSpreadsheet className="size-4" />
            <span className="hidden sm:inline">Export Excel</span>
          </Button>
        </div>
      }
    >
      {toast && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200">
          <CheckCircle2 className="size-4 shrink-0" />
          {toast}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-white/[0.04]" />
          ))}
        </div>
      ) : (
        <>
          {/* ================= SUMMARY ================= */}
          {activeTab === 'summary' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard icon={Users} label="Students" value={students.length} accent="text-sky-300 bg-sky-500/10 border-sky-400/20" />
                <StatCard icon={Award} label="Ambassadors" value={ambassadors.length} />
                <StatCard
                  icon={UserCheck}
                  label="Total Referrals"
                  value={referrals.length}
                  subtext={`${duplicateEmails.size} duplicate email(s)`}
                  accent="text-emerald-300 bg-emerald-500/10 border-emerald-400/20"
                />
                <StatCard
                  icon={Clock}
                  label="Pending Approvals"
                  value={pendingApprovals}
                  subtext={`${pendingApps.length} apps · ${pendingSubs.length} proofs`}
                  accent="text-amber-300 bg-amber-500/10 border-amber-400/20"
                />
              </div>

              <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
                <div className="min-w-0 overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 p-4 sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-white">Action Required</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('submissions')}
                      className="shrink-0 whitespace-nowrap text-xs font-medium text-electric-300 hover:underline"
                    >
                      Verify proofs →
                    </button>
                  </div>
                  <div className="mt-4 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] px-3.5 py-3 sm:px-4">
                      <span className="min-w-0 text-ink-300">Pending Ambassador Applications</span>
                      <span className="shrink-0 font-mono font-semibold text-amber-300">{pendingApps.length}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] px-3.5 py-3 sm:px-4">
                      <span className="min-w-0 text-ink-300">Pending Task Proof Submissions</span>
                      <span className="shrink-0 font-mono font-semibold text-amber-300">{pendingSubs.length}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] px-3.5 py-3 sm:px-4">
                      <span className="min-w-0 text-ink-300">Duplicate Referral Alerts</span>
                      <span className="shrink-0 font-mono font-semibold text-rose-300">{duplicateEmails.size}</span>
                    </div>
                  </div>
                </div>

                <div className="min-w-0 overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 p-4 sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-white">Top Colleges</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('reports')}
                      className="shrink-0 whitespace-nowrap text-xs font-medium text-electric-300 hover:underline"
                    >
                      Full report →
                    </button>
                  </div>
                  <div className="mt-4 space-y-2.5 text-sm">
                    {collegeReports.slice(0, 4).map((c) => (
                      <div key={c.college} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] px-3.5 py-3 sm:px-4">
                        <span className="min-w-0 flex-1 truncate font-medium text-white">{c.college}</span>
                        <span className="shrink-0 whitespace-nowrap font-mono text-xs text-electric-300">{c.totalPoints} GigBits</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= STUDENTS DIRECTORY ================= */}
          {activeTab === 'students' && (
            <AdminStudentInspector
              students={students}
              certificates={certificates}
              applications={applications}
              onOpenAmbassadorAdmin={() => switchAdminMode('ambassadors')}
              onPreviewCert={setPreviewCert}
            />
          )}

          {/* ================= CONTACT INQUIRIES ================= */}
          {activeTab === 'inquiries' && (
            <div className="space-y-4">
              {inquiries.length === 0 ? (
                <EmptyState
                  icon={MessageSquare}
                  title="No contact inquiries yet"
                  description="Messages submitted from the website Contact form will appear here automatically."
                />
              ) : (
                inquiries.map((inq) => {
                  const waDigits = String(inq.whatsapp || '').replace(/[^\d]/g, '')
                  return (
                    <div key={inq.id} className="min-w-0 overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 p-4 sm:p-5">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full border border-electric-400/25 bg-electric-500/10 px-2.5 py-0.5 font-mono text-[0.65rem] font-medium text-electric-300 uppercase">
                              {inq.inquiry_type}
                            </span>
                            <h3 className="font-display text-base font-semibold text-white">
                              {inq.subject}
                            </h3>
                            <span className="font-mono text-[0.65rem] text-ink-500">
                              {String(inq.created_at || '').slice(0, 10)}
                            </span>
                          </div>
                          <p className="mt-1.5 break-words text-xs text-ink-300">
                            <strong className="text-white">{inq.name}</strong> · {inq.email}
                            {inq.organization ? ` · ${inq.organization}` : ''}
                          </p>
                          {inq.whatsapp && (
                            <p className="mt-1 text-xs text-emerald-300">
                              WhatsApp:{' '}
                              <a
                                href={`https://wa.me/${waDigits}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono underline underline-offset-2 hover:text-emerald-200"
                              >
                                {inq.whatsapp}
                              </a>
                            </p>
                          )}
                          <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-ink-300">
                            {inq.message}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteContactInquiry(inq.id)
                            await loadAll()
                            notify('Inquiry deleted.')
                          }}
                          className="shrink-0 rounded-lg border border-rose-500/25 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                          aria-label="Delete inquiry"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}

          {/* ================= APPLICATIONS ================= */}
          {activeTab === 'applications' && (() => {
            const inspectedApp = applications.find((a) => a.id === selectedAppId) || null
            if (inspectedApp) {
              const waDigits = String(inspectedApp.whatsapp || '').replace(/[^\d]/g, '')
              return (
                <div className="space-y-6">
                  <button
                    type="button"
                    onClick={() => setSelectedAppId(null)}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-ink-300 transition hover:bg-white/[0.08] hover:text-white"
                  >
                    <ArrowLeft className="size-3.5" />
                    Back to All Applications
                  </button>

                  <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
                    <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-5 sm:flex-row sm:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-2xl font-semibold text-white">
                            {inspectedApp.full_name}
                          </h2>
                          <StatusBadge status={inspectedApp.status} />
                        </div>
                        <p className="mt-1 text-sm text-ink-300">{inspectedApp.email}</p>
                        <p className="mt-1 font-mono text-[0.68rem] text-ink-500">
                          Cohort: {inspectedApp.cohort || '2027–28 Cohort'} · Applied:{' '}
                          {String(inspectedApp.created_at || '').slice(0, 10) || '—'}
                        </p>
                      </div>
                      {inspectedApp.status === 'pending' && (
                        <div className="flex shrink-0 gap-2">
                          <Button
                            size="sm"
                            onClick={async () => {
                              await handleAppDecision(inspectedApp.id, 'approved')
                              setSelectedAppId(null)
                            }}
                          >
                            <CheckCircle2 className="size-4" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="glass"
                            onClick={async () => {
                              await handleAppDecision(inspectedApp.id, 'rejected')
                              setSelectedAppId(null)
                            }}
                          >
                            <XCircle className="size-4 text-rose-300" /> Reject
                          </Button>
                        </div>
                      )}
                    </div>

                    {inspectedApp.status === 'rejected' && inspectedApp.rejection_reason && (
                      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-rose-400" />
                        <span>{inspectedApp.rejection_reason}</span>
                      </div>
                    )}

                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4">
                        <p className="font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">WhatsApp / Phone</p>
                        {waDigits ? (
                          <a
                            href={`https://wa.me/${waDigits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm font-medium text-emerald-300 hover:underline"
                          >
                            <MessageCircle className="size-4" /> {inspectedApp.whatsapp}
                          </a>
                        ) : (
                          <p className="mt-1 text-sm text-ink-400">Not provided</p>
                        )}
                      </div>
                      <div className="rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4">
                        <p className="font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">College / University</p>
                        <p className="mt-1 text-sm font-medium text-white">{inspectedApp.college || '—'}</p>
                      </div>
                      <div className="rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4">
                        <p className="font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">Course &amp; Year</p>
                        <p className="mt-1 text-sm font-medium text-white">{inspectedApp.year || '—'}</p>
                      </div>
                      <div className="rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4">
                        <p className="font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">City</p>
                        <p className="mt-1 text-sm font-medium text-white">{inspectedApp.city || 'Not provided'}</p>
                      </div>
                      <div className="rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4 sm:col-span-2">
                        <p className="font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">LinkedIn / Instagram</p>
                        {inspectedApp.linkedin_url ? (
                          <a
                            href={inspectedApp.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1.5 break-all text-sm text-electric-300 hover:underline"
                          >
                            {inspectedApp.linkedin_url} <ExternalLink className="size-3.5 shrink-0" />
                          </a>
                        ) : (
                          <p className="mt-1 text-sm text-ink-400">Not provided</p>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4">
                        <p className="font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">
                          Portfolio / GitHub
                        </p>
                        {inspectedApp.portfolio_url ? (
                          <a
                            href={inspectedApp.portfolio_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex items-center gap-1.5 break-all text-sm text-electric-300 hover:underline"
                          >
                            {inspectedApp.portfolio_url} <ExternalLink className="size-3.5 shrink-0" />
                          </a>
                        ) : (
                          <p className="mt-1.5 text-sm text-ink-400">Not provided</p>
                        )}
                      </div>
                      <div className="rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4">
                        <p className="font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">
                          Resume / CV
                        </p>
                        {inspectedApp.resume_url ? (
                          <a
                            href={inspectedApp.resume_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-electric-500/15 px-3 py-1.5 text-xs font-semibold text-electric-300 ring-1 ring-electric-400/30 transition hover:bg-electric-500/25"
                          >
                            View / Download Resume <ExternalLink className="size-3.5" />
                          </a>
                        ) : (
                          <p className="mt-1.5 text-sm text-ink-400">Not provided</p>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4">
                        <p className="font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">
                          Clubs / Communities
                        </p>
                        <p className="mt-1.5 whitespace-pre-line text-sm text-ink-200">
                          {inspectedApp.clubs || 'Not provided'}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4">
                        <p className="font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">
                          Events Led / Organized
                        </p>
                        <p className="mt-1.5 whitespace-pre-line text-sm text-ink-200">
                          {inspectedApp.events_led || 'Not provided'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4">
                      <p className="font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">
                        Reason for Joining
                      </p>
                      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-200">
                        {inspectedApp.motivation || '—'}
                      </p>
                    </div>

                    {/* Onboarding Tasks Verification */}
                    <div className="mt-5 border-t border-white/[0.07] pt-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-mono text-[0.68rem] font-semibold tracking-wider text-electric-300 uppercase">
                          Mandatory Onboarding Task Proofs
                        </p>
                        {(() => {
                          const d = getDeadlineStatus(inspectedApp)
                          const submitted = Boolean(inspectedApp.onboarding_submitted_at)
                          if (submitted) {
                            return (
                              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[0.62rem] font-semibold text-emerald-300 uppercase">
                                Submitted
                              </span>
                            )
                          }
                          if (d.expired) {
                            return (
                              <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 font-mono text-[0.62rem] font-semibold text-rose-300 uppercase">
                                Expired
                              </span>
                            )
                          }
                          if (d.label) {
                            return (
                              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[0.62rem] font-semibold text-amber-300 uppercase">
                                {d.label}
                              </span>
                            )
                          }
                          return null
                        })()}
                      </div>
                      <div className="mt-3 grid gap-4 sm:grid-cols-2">
                        {/* Task 1 */}
                        <div className="rounded-2xl border border-white/[0.08] bg-ink-950/60 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white">
                              Task 1: Unstop Quiz (10 Referrals)
                            </p>
                            <span
                              className={`rounded-full px-2 py-0.5 font-mono text-[0.6rem] uppercase ${
                                inspectedApp.task1_proof_url
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : 'bg-amber-500/15 text-amber-300'
                              }`}
                            >
                              {inspectedApp.task1_proof_url ? 'Proof uploaded' : 'Missing'}
                            </span>
                          </div>
                          <p className="mt-2 font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">
                            Unstop Referral ID / Link
                          </p>
                          <p className="mt-0.5 break-all text-sm text-ink-200">
                            {inspectedApp.unstop_referral_id || 'Not provided'}
                          </p>
                          {inspectedApp.task1_proof_url && (
                            <a
                              href={inspectedApp.task1_proof_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group mt-3 block overflow-hidden rounded-xl border border-white/10"
                            >
                              <img
                                src={inspectedApp.task1_proof_url}
                                alt="Task 1 Unstop referral proof"
                                className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                              <span className="flex items-center justify-center gap-1.5 bg-white/[0.04] py-2 text-xs font-medium text-electric-300">
                                Open Full Screenshot <ExternalLink className="size-3" />
                              </span>
                            </a>
                          )}
                        </div>

                        {/* Task 2 */}
                        <div className="rounded-2xl border border-white/[0.08] bg-ink-950/60 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white">
                              Task 2: LinkedIn Event Post
                            </p>
                            <span
                              className={`rounded-full px-2 py-0.5 font-mono text-[0.6rem] uppercase ${
                                inspectedApp.task2_proof_url
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : 'bg-amber-500/15 text-amber-300'
                              }`}
                            >
                              {inspectedApp.task2_proof_url ? 'Proof uploaded' : 'Missing'}
                            </span>
                          </div>
                          <p className="mt-2 font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">
                            LinkedIn Post Link
                          </p>
                          {inspectedApp.event_post_url ? (
                            <a
                              href={inspectedApp.event_post_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-0.5 inline-flex items-center gap-1.5 break-all text-sm text-electric-300 hover:underline"
                            >
                              {inspectedApp.event_post_url}
                              <ExternalLink className="size-3.5 shrink-0" />
                            </a>
                          ) : (
                            <p className="mt-0.5 text-sm text-ink-400">Not provided</p>
                          )}
                          {inspectedApp.task2_proof_url && (
                            <a
                              href={inspectedApp.task2_proof_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group mt-3 block overflow-hidden rounded-xl border border-white/10"
                            >
                              <img
                                src={inspectedApp.task2_proof_url}
                                alt="Task 2 LinkedIn event post proof"
                                className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                              <span className="flex items-center justify-center gap-1.5 bg-white/[0.04] py-2 text-xs font-medium text-electric-300">
                                Open Full Screenshot <ExternalLink className="size-3" />
                              </span>
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Tasks 3, 4, 5 */}
                      <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        {[
                          { label: 'Task 3: Follow LinkedIn', key: 'task3_proof_url' },
                          { label: 'Task 4: Follow Instagram', key: 'task4_proof_url' },
                          { label: 'Task 5: Join WhatsApp Community', key: 'task5_proof_url' },
                        ].map((t) => {
                          const url = inspectedApp[t.key]
                          return (
                            <div key={t.key} className="rounded-2xl border border-white/[0.08] bg-ink-950/60 p-4">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-white">{t.label}</p>
                                <span
                                  className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[0.58rem] uppercase ${
                                    url ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
                                  }`}
                                >
                                  {url ? 'Done' : 'Missing'}
                                </span>
                              </div>
                              {url ? (
                                <a
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group mt-3 block overflow-hidden rounded-xl border border-white/10"
                                >
                                  <img
                                    src={url}
                                    alt={t.label}
                                    className="h-32 w-full object-cover transition duration-300 group-hover:scale-105"
                                  />
                                  <span className="flex items-center justify-center gap-1 bg-white/[0.04] py-1.5 text-[0.7rem] font-medium text-electric-300">
                                    Open <ExternalLink className="size-3" />
                                  </span>
                                </a>
                              ) : (
                                <p className="mt-3 text-xs text-ink-500">No screenshot uploaded yet.</p>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )
            }

            return (
              <div className="space-y-4">
                {applications.length === 0 ? (
                  <EmptyState icon={UserCheck} title="No applications yet" />
                ) : (
                  applications.map((app) => (
                    <div key={app.id} className="min-w-0 overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 p-4 sm:p-5">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-semibold text-white">{app.full_name}</h3>
                            <StatusBadge status={app.status} />
                          </div>
                          <p className="mt-1 break-words text-xs text-ink-300">
                            {app.email} · {app.college} · {app.year}
                          </p>
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-400">{app.motivation}</p>
                          {(app.clubs || app.events_led) && (
                            <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-ink-300">
                              {app.clubs && (
                                <span>
                                  <strong className="text-ink-200">Clubs:</strong> {app.clubs}
                                </span>
                              )}
                              {app.events_led && (
                                <span>
                                  <strong className="text-ink-200">Events Led:</strong> {app.events_led}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedAppId(app.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-electric-400/30 bg-electric-500/10 px-3 py-1.5 text-xs font-medium text-electric-300 transition hover:bg-electric-500/20"
                          >
                            <Eye className="size-3.5" /> Inspect
                          </button>
                          {app.status === 'pending' && (
                            <>
                              <Button size="sm" onClick={() => handleAppDecision(app.id, 'approved')}>
                                <CheckCircle2 className="size-4" /> Approve
                              </Button>
                              <Button size="sm" variant="glass" onClick={() => handleAppDecision(app.id, 'rejected')}>
                                <XCircle className="size-4 text-rose-300" /> Reject
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )
          })()}

          {/* ================= AMBASSADORS COMMAND DASHBOARD ================= */}
          {activeTab === 'ambassadors' && (
            <AdminAmbassadorInspector
              ambassadors={ambassadors}
              referrals={referrals}
              submissions={submissions}
              tasks={tasks}
              certificates={certificates}
              duplicateEmails={duplicateEmails}
              onAdjustPoints={async (id, delta) => {
                await adjustUserPoints(id, delta)
                await loadAll()
                notify(`Updated GigBits by ${delta > 0 ? `+${delta}` : delta}.`)
              }}
              onRemoveAmbassador={handleRemoveAmbassador}
              onPreviewCert={setPreviewCert}
            />
          )}

          {/* ================= TASKS ================= */}
          {activeTab === 'tasks' && (
            <div className="space-y-6">
              <form onSubmit={handleCreateTask} className="min-w-0 overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 p-4 sm:p-6">
                <h2 className="font-display text-lg font-semibold text-white">Create Weekly Task</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    required
                    type="text"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="Task title"
                    className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white lg:col-span-2"
                  />
                  <input
                    type="text"
                    value={taskWeek}
                    onChange={(e) => setTaskWeek(e.target.value)}
                    placeholder="Week 4"
                    className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white"
                  />
                  <input
                    required
                    type="number"
                    min="0"
                    value={taskPoints}
                    onChange={(e) => setTaskPoints(e.target.value)}
                    placeholder="GigBits"
                    className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white"
                  />
                  <textarea
                    rows={2}
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                    placeholder="Instructions & proof requirements..."
                    className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white sm:col-span-2 lg:col-span-3"
                  />
                  <input
                    type="date"
                    value={taskDeadline}
                    onChange={(e) => setTaskDeadline(e.target.value)}
                    className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <Button type="submit" size="sm" className="mt-4">
                  <Plus className="size-4" /> Create Task
                </Button>
              </form>

              <div className="grid gap-4 md:grid-cols-2">
                {tasks.map((t) => (
                  <div key={t.id} className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-ink-900/80 p-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-electric-300">{t.week_label} · +{t.points} GigBits</span>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteTask(t.id)
                            await loadAll()
                            notify('Task deleted.')
                          }}
                          className="text-ink-500 hover:text-rose-400"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      <h3 className="mt-2 font-display text-base font-semibold text-white">{t.title}</h3>
                      <p className="mt-1 text-xs text-ink-400">{t.description}</p>
                    </div>
                    <p className="mt-3 font-mono text-[0.65rem] text-ink-500">Deadline: {t.deadline || 'Open'}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= SUBMISSIONS ================= */}
          {activeTab === 'submissions' && (
            <div className="space-y-4">
              {submissions.length === 0 ? (
                <EmptyState icon={CheckCircle2} title="No submissions to review" />
              ) : (
                submissions.map((sub) => {
                  const task = tasks.find((t) => t.id === sub.task_id)
                  const amb = profiles.find((p) => p.id === sub.ambassador_id)
                  return (
                    <div key={sub.id} className="min-w-0 overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 p-4 sm:p-5">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-semibold text-white">{task?.title || 'Task Proof'}</h3>
                            <StatusBadge status={sub.status} />
                          </div>
                          <p className="mt-1 break-words text-xs text-ink-300">
                            By {amb?.full_name || 'Ambassador'} ({amb?.college || '—'}) · Reward: +{task?.points || 0} GigBits
                          </p>
                          <p className="mt-2 text-xs text-ink-400">{sub.proof_note}</p>
                          {sub.proof_url && (
                            <a
                              href={sub.proof_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-flex items-center gap-1 text-xs text-electric-300 hover:underline"
                            >
                              Open Proof <ExternalLink className="size-3" />
                            </a>
                          )}
                        </div>
                        {sub.status === 'pending' && (
                          <div className="flex shrink-0 gap-2">
                            <Button size="sm" onClick={() => handleReviewSubmission(sub, 'approved')}>
                              Approve (+{task?.points || 0})
                            </Button>
                            <Button size="sm" variant="glass" onClick={() => handleReviewSubmission(sub, 'rejected')}>
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}

          {/* ================= REFERRALS DUPLICATE CHECK ================= */}
          {activeTab === 'referrals' && (
            <div className="min-w-0 overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">Referral Verification &amp; Duplicate Check</h2>
                  <p className="text-xs text-ink-400">
                    Emails appearing more than once are automatically flagged for review.
                  </p>
                </div>
                {duplicateEmails.size > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-medium text-rose-200">
                    <AlertTriangle className="size-3.5" />
                    {duplicateEmails.size} Duplicate Email Detected
                  </span>
                )}
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.08] font-mono text-[0.65rem] tracking-wider text-ink-400 uppercase">
                      <th className="pb-3">Referred Student</th>
                      <th className="pb-3">Code</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {referrals.map((r) => {
                      const isDup = duplicateEmails.has(String(r.referred_email || '').trim().toLowerCase())
                      return (
                        <tr key={r.id} className={isDup ? 'bg-rose-500/[0.07]' : ''}>
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-white">{r.referred_name}</span>
                              {isDup && (
                                <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[0.6rem] font-semibold text-rose-300">
                                  DUPLICATE
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-ink-400">{r.referred_email} · {r.college}</p>
                          </td>
                          <td className="py-3 font-mono text-xs text-electric-300">{r.referral_code}</td>
                          <td className="py-3"><StatusBadge status={r.status} /></td>
                          <td className="py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateReferralStatus(r.id, 'verified', '', 50)
                                  await loadAll()
                                  notify('Referral verified (+50 GigBits).')
                                }}
                                className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25"
                              >
                                Verify
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateReferralStatus(r.id, 'flagged', 'Duplicate or suspicious entry', 0)
                                  await loadAll()
                                  notify('Referral flagged as fake/duplicate.')
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/25"
                              >
                                <Flag className="size-3" /> Flag
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteReferral(r.id)
                                  await loadAll()
                                  notify('Referral removed.')
                                }}
                                className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/25"
                                aria-label="Delete referral"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= POINTS & LEADERBOARD ================= */}
          {activeTab === 'leaderboard' && (
            <div className="min-w-0 overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 p-4 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-white">GigBits &amp; Leaderboard Control</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[580px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.08] font-mono text-[0.65rem] tracking-wider text-ink-400 uppercase">
                      <th className="pb-3">Rank</th>
                      <th className="pb-3">Name</th>
                      <th className="pb-3">Role</th>
                      <th className="pb-3">GigBits</th>
                      <th className="pb-3 text-right">Adjust</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {profiles.filter((p) => p.role !== 'admin').map((u, i) => (
                      <tr key={u.id}>
                        <td className="py-3 font-mono text-electric-300">#{i + 1}</td>
                        <td className="py-3">
                          <p className="font-medium text-white">{u.full_name}</p>
                          <p className="text-xs text-ink-400">{u.college}</p>
                        </td>
                        <td className="py-3 capitalize text-ink-300">{u.role}</td>
                        <td className="py-3 font-mono font-semibold text-white">{u.points || 0}</td>
                        <td className="py-3 text-right">
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                await adjustUserPoints(u.id, 25)
                                await loadAll()
                                notify(`+25 GigBits to ${u.full_name}`)
                              }}
                              className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-mono text-xs text-emerald-300 hover:bg-emerald-500/25"
                            >
                              +25
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await adjustUserPoints(u.id, -25)
                                await loadAll()
                                notify(`-25 GigBits from ${u.full_name}`)
                              }}
                              className="rounded-lg bg-rose-500/15 px-2.5 py-1 font-mono text-xs text-rose-300 hover:bg-rose-500/25"
                            >
                              -25
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= OPPORTUNITIES CRUD ================= */}
          {activeTab === 'opportunities' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveOpportunity} className="min-w-0 overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 p-4 sm:p-6">
                <h2 className="font-display text-lg font-semibold text-white">
                  {editingOppId ? 'Edit Opportunity' : 'Add Opportunity'}
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <input required type="text" placeholder="Title" value={oppForm.title} onChange={(e) => setOppForm({ ...oppForm, title: e.target.value })} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white" />
                  <input required type="text" placeholder="Organization" value={oppForm.organization} onChange={(e) => setOppForm({ ...oppForm, organization: e.target.value })} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white" />
                  <select value={oppForm.category} onChange={(e) => setOppForm({ ...oppForm, category: e.target.value })} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white">
                    <option value="internship">Internship</option>
                    <option value="hackathon">Hackathon</option>
                    <option value="scholarship">Scholarship</option>
                    <option value="workshop">Workshop</option>
                    <option value="event">Event</option>
                  </select>
                  <input type="text" placeholder="Mode (Online / Hybrid)" value={oppForm.mode} onChange={(e) => setOppForm({ ...oppForm, mode: e.target.value })} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white" />
                  <input type="text" placeholder="Stipend / Prize" value={oppForm.stipend_or_prize} onChange={(e) => setOppForm({ ...oppForm, stipend_or_prize: e.target.value })} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white" />
                  <input type="date" value={oppForm.deadline} onChange={(e) => setOppForm({ ...oppForm, deadline: e.target.value })} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white" />
                  <input required type="url" placeholder="Apply / Register URL" value={oppForm.apply_url} onChange={(e) => setOppForm({ ...oppForm, apply_url: e.target.value })} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white lg:col-span-2" />
                  <input type="text" placeholder="Tags (comma separated)" value={oppForm.tags} onChange={(e) => setOppForm({ ...oppForm, tags: e.target.value })} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white" />
                  <textarea rows={2} placeholder="Short description" value={oppForm.description} onChange={(e) => setOppForm({ ...oppForm, description: e.target.value })} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white sm:col-span-2 lg:col-span-3" />

                  {/* Event / Opportunity Banner Upload */}
                  <div className="sm:col-span-2 lg:col-span-3">
                    <p className="mb-2 text-xs font-medium text-ink-300">Event Banner (optional)</p>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-ink-950/60 px-4 py-2.5 text-xs font-medium text-ink-200 transition hover:border-electric-400/50 hover:text-white">
                        {uploadingBanner ? (
                          <LoaderCircle className="size-4 animate-spin text-electric-400" />
                        ) : (
                          <ImagePlus className="size-4 text-electric-400" />
                        )}
                        {uploadingBanner ? 'Uploading...' : 'Upload Banner Image'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleBannerUpload}
                          disabled={uploadingBanner}
                          className="sr-only"
                        />
                      </label>
                      <input
                        type="url"
                        placeholder="Or paste banner image URL"
                        value={oppForm.banner_url}
                        onChange={(e) => setOppForm({ ...oppForm, banner_url: e.target.value })}
                        className="flex-1 rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white"
                      />
                    </div>
                    {oppForm.banner_url && (
                      <div className="relative mt-3 inline-block overflow-hidden rounded-2xl border border-white/10">
                        <img
                          src={oppForm.banner_url}
                          alt="Banner preview"
                          className="h-32 w-full max-w-60 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setOppForm({ ...oppForm, banner_url: '' })}
                          aria-label="Remove banner"
                          className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-ink-950/80 text-white hover:bg-rose-600"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button type="submit" size="sm" disabled={uploadingBanner}>
                    <Plus className="size-4" /> {editingOppId ? 'Save Changes' : 'Add Opportunity'}
                  </Button>
                  {editingOppId && (
                    <Button type="button" size="sm" variant="glass" onClick={() => setEditingOppId(null)}>
                      Cancel
                    </Button>
                  )}
                </div>
              </form>

              <div className="space-y-3">
                {opportunities.map((o) => (
                  <div key={o.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.08] bg-ink-900/80 p-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3.5">
                      {o.banner_url && (
                        <img
                          src={o.banner_url}
                          alt={o.title}
                          className="h-14 w-24 shrink-0 rounded-xl border border-white/10 object-cover"
                        />
                      )}
                      <div>
                        <p className="font-display text-sm font-semibold text-white">{o.title}</p>
                        <p className="text-xs text-ink-400">
                          {o.organization} · <span className="capitalize">{o.category}</span> · {o.stipend_or_prize || 'Free'}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditOpportunity(o)}
                        className="rounded-lg border border-white/10 bg-white/5 p-2 text-ink-300 hover:text-white"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteOpportunity(o.id)
                          await loadAll()
                          notify('Opportunity deleted.')
                        }}
                        className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= CERTIFICATES ================= */}
          {activeTab === 'certificates' && (
            <div className="space-y-6">
              <form onSubmit={handleIssueCert} className="min-w-0 overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 p-4 sm:p-6">
                <h2 className="font-display text-lg font-semibold text-white">Issue New Certificate</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <select value={certUserId} onChange={(e) => setCertUserId(e.target.value)} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white">
                    <option value="">Select Registered User (optional)...</option>
                    {profiles.filter((p) => p.role !== 'admin').map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.full_name} ({u.role})
                      </option>
                    ))}
                  </select>
                  <input type="text" value={certRecipient} onChange={(e) => setCertRecipient(e.target.value)} placeholder="Or custom recipient name" className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white" />
                  <input required type="text" value={certTitle} onChange={(e) => setCertTitle(e.target.value)} placeholder="Certificate Title" className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white" />
                  <select value={certCategory} onChange={(e) => setCertCategory(e.target.value)} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white">
                    <option value="Ambassador">Ambassador</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Excellence">Excellence</option>
                  </select>
                </div>
                <Button type="submit" size="sm" className="mt-4">
                  <FileBadge2 className="size-4" /> Issue Certificate
                </Button>
              </form>

              <div className="grid gap-3 md:grid-cols-2">
                {certificates.map((cert) => (
                  <div key={cert.id} className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-ink-900/80 p-4">
                    <div className="min-w-0 flex-1 break-words">
                      <p className="font-display text-sm font-semibold text-white">{cert.recipient_name}</p>
                      <p className="text-xs text-ink-300">{cert.title}</p>
                      <p className="mt-0.5 font-mono text-[0.65rem] text-ink-500">{cert.certificate_code}</p>
                    </div>
                    <Button size="sm" variant="glass" onClick={() => setPreviewCert(cert)}>
                      <Download className="size-3.5" /> View
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= ANNOUNCEMENTS ================= */}
          {activeTab === 'announcements' && (
            <div className="space-y-6">
              <form onSubmit={handleCreateAnnouncement} className="min-w-0 overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 p-4 sm:p-6">
                <h2 className="font-display text-lg font-semibold text-white">Publish Announcement</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <input required type="text" placeholder="Title" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white sm:col-span-2" />
                  <select value={annAudience} onChange={(e) => setAnnAudience(e.target.value)} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white">
                    <option value="all">All Users</option>
                    <option value="ambassadors">Ambassadors Only</option>
                    <option value="students">Students Only</option>
                  </select>
                  <textarea required rows={3} placeholder="Announcement message..." value={annBody} onChange={(e) => setAnnBody(e.target.value)} className="rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white sm:col-span-2" />
                  <select value={annPriority} onChange={(e) => setAnnPriority(e.target.value)} className="h-fit rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white">
                    <option value="normal">Normal Priority</option>
                    <option value="important">Important</option>
                  </select>
                </div>
                <Button type="submit" size="sm" className="mt-4">
                  <Bell className="size-4" /> Post Announcement
                </Button>
              </form>

              <div className="space-y-3">
                {announcements.map((a) => (
                  <div key={a.id} className="flex min-w-0 items-start justify-between gap-3 rounded-2xl border border-white/[0.08] bg-ink-900/80 p-4 sm:p-5">
                    <div className="min-w-0 flex-1 break-words">
                      <div className="flex items-center gap-2">
                        <p className="font-display text-sm font-semibold text-white">{a.title}</p>
                        <StatusBadge status={a.priority} />
                      </div>
                      <p className="mt-1 text-xs text-ink-300">{a.body}</p>
                      <p className="mt-1 font-mono text-[0.65rem] text-ink-500">Audience: {a.audience}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteAnnouncement(a.id)
                        await loadAll()
                        notify('Announcement deleted.')
                      }}
                      className="text-ink-500 hover:text-rose-400"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= COLLEGE REPORTS & EXCEL EXPORT ================= */}
          {activeTab === 'reports' && (
            <div className="min-w-0 overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">College-wise Performance Report</h2>
                  <p className="text-xs text-ink-400">
                    Export includes 3 sheets: College Report, Ambassadors, and Referrals with duplicate flags.
                  </p>
                </div>
                <Button size="sm" onClick={handleExportExcel}>
                  <FileSpreadsheet className="size-4" /> Download .xlsx Report
                </Button>
              </div>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.08] font-mono text-[0.65rem] tracking-wider text-ink-400 uppercase">
                      <th className="pb-3">College</th>
                      <th className="pb-3 text-center">Students</th>
                      <th className="pb-3 text-center">Ambassadors</th>
                      <th className="pb-3 text-center">Verified Refs</th>
                      <th className="pb-3 text-center">Pending</th>
                      <th className="pb-3 text-center">Flagged</th>
                      <th className="pb-3 text-right">GigBits</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {collegeReports.map((c) => (
                      <tr key={c.college}>
                        <td className="py-3 font-medium text-white">{c.college}</td>
                        <td className="py-3 text-center text-ink-300">{c.students}</td>
                        <td className="py-3 text-center text-ink-300">{c.ambassadors}</td>
                        <td className="py-3 text-center font-mono text-emerald-300">{c.verifiedRefs}</td>
                        <td className="py-3 text-center font-mono text-amber-300">{c.pendingRefs}</td>
                        <td className="py-3 text-center font-mono text-rose-300">{c.flaggedRefs}</td>
                        <td className="py-3 text-right font-mono font-semibold text-electric-300">{c.totalPoints}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      <CertificateModal certificate={previewCert} onClose={() => setPreviewCert(null)} />
    </DashboardShell>
  )
}
