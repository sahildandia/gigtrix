import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import {
  Award,
  Bell,
  Camera,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileBadge2,
  Gift,
  LayoutDashboard,
  QrCode,
  Trophy,
  Upload,
  User,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  fetchAnnouncements,
  fetchCertificates,
  fetchProfiles,
  fetchReferrals,
  fetchRewards,
  fetchSubmissions,
  fetchTasks,
  submitTaskProof,
  updateProfile,
  uploadAsset,
} from '../lib/dataService'
import { cn } from '../lib/cn'
import { DashboardShell } from '../components/dashboard/DashboardShell'
import { CertificateModal } from '../components/dashboard/CertificateModal'
import { EmptyState, StatCard, StatusBadge } from '../components/dashboard/StatusBadge'
import { Button } from '../components/ui/Button'

export function AmbassadorDashboard() {
  const { profile, refreshProfile } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [profiles, setProfiles] = useState([])
  const [referrals, setReferrals] = useState([])
  const [tasks, setTasks] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [rewards, setRewards] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [certificates, setCertificates] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState('')
  const [selectedCert, setSelectedCert] = useState(null)

  // Referral copy state
  const [copiedField, setCopiedField] = useState('')
  const qrWrapRef = useRef(null)

  // Proof submission state
  const [proofTaskId, setProofTaskId] = useState('')
  const [proofUrl, setProofUrl] = useState('')
  const [proofNote, setProofNote] = useState('')
  const [proofFile, setProofFile] = useState(null)
  const [submittingProof, setSubmittingProof] = useState(false)

  // Profile edit state
  const [editName, setEditName] = useState('')
  const [editCollege, setEditCollege] = useState('')
  const [editYear, setEditYear] = useState('')
  const [editBio, setEditBio] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const notify = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const loadAll = useCallback(async () => {
    if (!profile?.id) return
    setLoading(true)
    try {
      const results = await Promise.allSettled([
        fetchProfiles(),
        fetchReferrals(profile.id),
        fetchTasks(),
        fetchSubmissions(profile.id),
        fetchRewards(),
        fetchAnnouncements('ambassadors'),
        fetchCertificates(profile.id),
      ])
      const [rProfiles, rRefs, rTasks, rSubs, rRewards, rAnns, rCerts] = results
      if (rProfiles.status === 'fulfilled') setProfiles(rProfiles.value)
      if (rRefs.status === 'fulfilled') setReferrals(rRefs.value)
      if (rTasks.status === 'fulfilled') setTasks(rTasks.value)
      if (rSubs.status === 'fulfilled') setSubmissions(rSubs.value)
      if (rRewards.status === 'fulfilled') setRewards(rRewards.value)
      if (rAnns.status === 'fulfilled') setAnnouncements(rAnns.value)
      if (rCerts.status === 'fulfilled') setCertificates(rCerts.value)

      const failed = results.find((r) => r.status === 'rejected')
      if (failed) {
        console.error('AmbassadorDashboard load error:', failed.reason)
      }
    } finally {
      setLoading(false)
    }
  }, [profile?.id])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  // Refresh tasks & submissions immediately whenever opening Weekly Tasks tab
  useEffect(() => {
    if (activeTab !== 'tasks' || !profile?.id) return
    fetchTasks().then(setTasks).catch((err) => console.error('Tasks load error:', err))
    fetchSubmissions(profile.id).then(setSubmissions).catch(() => {})
  }, [activeTab, profile?.id])

  useEffect(() => {
    if (!profile) return
    setEditName(profile.full_name || '')
    setEditCollege(profile.college || '')
    setEditYear(profile.year || '2nd Year')
    setEditBio(profile.bio || '')
  }, [profile])

  const leaderboard = useMemo(() => {
    return profiles
      .filter((p) => p.role === 'ambassador' && p.is_active !== false)
      .sort((a, b) => (b.points || 0) - (a.points || 0))
  }, [profiles])

  const myRank = useMemo(() => {
    const idx = leaderboard.findIndex((p) => p.id === profile?.id)
    return idx === -1 ? '—' : `#${idx + 1}`
  }, [leaderboard, profile?.id])

  const verifiedCount = referrals.filter((r) => r.status === 'verified').length
  const pendingCount = referrals.filter((r) => r.status === 'pending').length
  const myPoints = profile?.points || 0

  const nextReward = useMemo(() => {
    return rewards.find((r) => r.points_required > myPoints) || rewards[rewards.length - 1] || null
  }, [rewards, myPoints])

  const rewardProgress = nextReward
    ? Math.min(100, Math.round((myPoints / Math.max(1, nextReward.points_required)) * 100))
    : 100

  const referralCode = profile?.referral_code || 'GT-AMB26'
  const referralLink = `${typeof window !== 'undefined' ? window.location.origin : 'https://gigtrix.com'}/login?ref=${referralCode}`

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(key)
      setTimeout(() => setCopiedField(''), 2000)
    } catch {
      notify('Could not copy automatically.')
    }
  }

  const handleDownloadQR = () => {
    const canvas = qrWrapRef.current?.querySelector('canvas')
    if (!canvas) return
    const url = canvas.toDataURL('image/png')
    const a = document.createElement('a')
    a.download = `gigtrix-qr-${referralCode}.png`
    a.href = url
    a.click()
  }

  const handleProofSubmit = async (e) => {
    e.preventDefault()
    if (!proofTaskId || (!proofUrl.trim() && !proofFile)) {
      notify('Select a task and provide a proof link or file.')
      return
    }
    setSubmittingProof(true)
    try {
      let finalUrl = proofUrl.trim()
      if (proofFile) {
        finalUrl = await uploadAsset('proofs', profile.id, proofFile)
      }
      await submitTaskProof({
        task_id: proofTaskId,
        ambassador_id: profile.id,
        proof_url: finalUrl,
        proof_note: proofNote.trim(),
      })
      setProofUrl('')
      setProofNote('')
      setProofFile(null)
      setProofTaskId('')
      await loadAll()
      notify('Proof submitted! Status is now Pending review.')
    } catch (err) {
      notify(err?.message || 'Failed to submit proof.')
    } finally {
      setSubmittingProof(false)
    }
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !profile?.id) return
    try {
      const url = await uploadAsset('avatars', profile.id, file)
      await updateProfile(profile.id, { avatar_url: url })
      await refreshProfile()
      await loadAll()
      notify('Profile photo updated!')
    } catch (err) {
      notify(err?.message || 'Photo upload failed.')
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!profile?.id) return
    setSavingProfile(true)
    try {
      await updateProfile(profile.id, {
        full_name: editName.trim(),
        college: editCollege.trim(),
        year: editYear,
        bio: editBio.trim(),
      })
      await refreshProfile()
      await loadAll()
      notify('Profile saved successfully.')
    } catch (err) {
      notify(err?.message || 'Could not save profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'referrals', label: 'Referrals & QR', icon: QrCode, badge: pendingCount },
    { id: 'tasks', label: 'Weekly Tasks', icon: ClipboardList, badge: tasks.length },
    { id: 'rewards', label: 'Rewards & Rules', icon: Gift },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'announcements', label: 'Announcements', icon: Bell, badge: announcements.length },
    { id: 'certificates', label: 'Certificates', icon: FileBadge2, badge: certificates.length },
    { id: 'profile', label: 'My Profile', icon: User },
  ]

  return (
    <DashboardShell
      title="Ambassador Dashboard"
      subtitle={`Welcome back, ${profile?.full_name || 'Ambassador'} · ${profile?.college || 'Campus Partner'}`}
      roleLabel="Campus Ambassador"
      roleBadgeClass="border-electric-400/30 bg-electric-500/10 text-electric-300"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onRefresh={loadAll}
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
          {/* ================= OVERVIEW ================= */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  icon={Trophy}
                  label="Total GigBits"
                  value={myPoints}
                  subtext={`Leaderboard Rank ${myRank}`}
                />
                <StatCard
                  icon={CheckCircle2}
                  label="Verified Referrals"
                  value={verifiedCount}
                  accent="text-emerald-300 bg-emerald-500/10 border-emerald-400/20"
                  subtext="Confirmed unique signups"
                />
                <StatCard
                  icon={Clock}
                  label="Pending Referrals"
                  value={pendingCount}
                  accent="text-amber-300 bg-amber-500/10 border-amber-400/20"
                  subtext="Awaiting admin check"
                />
                <StatCard
                  icon={FileBadge2}
                  label="Certificates"
                  value={certificates.length}
                  accent="text-sky-300 bg-sky-500/10 border-sky-400/20"
                  subtext="Ready to download"
                />
              </div>

              {/* Next Reward Progress */}
              {nextReward && (
                <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <span className="font-mono text-[0.65rem] tracking-[0.16em] text-electric-300 uppercase">
                        Progress to Next Reward
                      </span>
                      <h2 className="mt-1 font-display text-xl font-semibold text-white">
                        {nextReward.title}
                      </h2>
                      <p className="mt-1 text-xs text-ink-400">{nextReward.description}</p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="font-display text-2xl font-semibold text-white">
                        {myPoints} <span className="text-sm font-normal text-ink-400">/ {nextReward.points_required} GigBits</span>
                      </p>
                      <p className="text-xs text-emerald-300">
                        {myPoints >= nextReward.points_required
                          ? 'Unlocked!'
                          : `${nextReward.points_required - myPoints} points to go`}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-electric-500 via-plasma-400 to-emerald-400 transition-all duration-500"
                      style={{ width: `${rewardProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Quick Referrals + Latest Announcements */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-3xl border border-white/[0.08] bg-ink-900/80 p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-semibold text-white">Your Referral Code</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('referrals')}
                      className="text-xs font-medium text-electric-300 hover:underline"
                    >
                      Open QR &amp; List →
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-electric-400/25 bg-electric-500/10 px-4 py-3">
                    <span className="font-mono text-lg font-semibold tracking-wider text-white">
                      {referralCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(referralCode, 'code-ov')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                    >
                      {copiedField === 'code-ov' ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                      {copiedField === 'code-ov' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="mt-3 truncate text-xs text-ink-400">{referralLink}</p>
                </div>

                <div className="rounded-3xl border border-white/[0.08] bg-ink-900/80 p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-semibold text-white">Latest Announcements</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('announcements')}
                      className="text-xs font-medium text-electric-300 hover:underline"
                    >
                      View all →
                    </button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {announcements.slice(0, 2).map((a) => (
                      <div key={a.id} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-medium text-white">{a.title}</p>
                          <StatusBadge status={a.priority} />
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-ink-400">{a.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= REFERRALS & QR ================= */}
          {activeTab === 'referrals' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6 text-center">
                  <h2 className="font-display text-lg font-semibold text-white">Share Your Referral QR</h2>
                  <p className="mt-1 text-xs text-ink-400">Scan to sign up with your ambassador code attached.</p>

                  <div
                    ref={qrWrapRef}
                    className="mx-auto mt-5 inline-flex rounded-2xl bg-white p-4 shadow-glow"
                  >
                    <QRCodeCanvas value={referralLink} size={180} level="H" includeMargin />
                  </div>

                  <div className="mt-5 rounded-xl border border-white/10 bg-ink-950/80 px-4 py-2.5 font-mono text-base font-semibold tracking-wider text-electric-300">
                    {referralCode}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Button size="sm" variant="glass" onClick={() => handleCopy(referralCode, 'code')}>
                      {copiedField === 'code' ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                      {copiedField === 'code' ? 'Copied' : 'Copy Code'}
                    </Button>
                    <Button size="sm" variant="glass" onClick={() => handleCopy(referralLink, 'link')}>
                      {copiedField === 'link' ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                      {copiedField === 'link' ? 'Copied' : 'Copy Link'}
                    </Button>
                  </div>
                  <Button size="sm" className="mt-2 w-full" onClick={handleDownloadQR}>
                    <Download className="size-4" />
                    Download QR PNG
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-8">
                <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-white">Referral Activity</h2>
                      <p className="text-xs text-ink-400">
                        {verifiedCount} verified · {pendingCount} pending
                      </p>
                    </div>
                  </div>

                  {referrals.length === 0 ? (
                    <div className="mt-5">
                      <EmptyState
                        icon={Users}
                        title="No referrals yet"
                        description="Share your referral link or QR code on campus to start earning GigBits."
                      />
                    </div>
                  ) : (
                    <div className="mt-5 overflow-x-auto">
                      <table className="w-full min-w-[520px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-white/[0.08] font-mono text-[0.65rem] tracking-wider text-ink-400 uppercase">
                            <th className="pb-3">Student</th>
                            <th className="pb-3">College</th>
                            <th className="pb-3">Status</th>
                            <th className="pb-3 text-right">GigBits</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.05]">
                          {referrals.map((r) => (
                            <tr key={r.id}>
                              <td className="py-3">
                                <p className="font-medium text-white">{r.referred_name}</p>
                                <p className="text-xs text-ink-400">{r.referred_email}</p>
                              </td>
                              <td className="py-3 text-ink-300">{r.college || '—'}</td>
                              <td className="py-3">
                                <StatusBadge status={r.status} />
                              </td>
                              <td className="py-3 text-right font-mono text-xs text-emerald-300">
                                +{r.points_awarded || 0}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= TASKS & PROOF UPLOAD ================= */}
          {activeTab === 'tasks' && (
            <div className="space-y-6">
              {tasks.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No tasks assigned yet"
                  description="New weekly tasks created by the admin team will appear here automatically."
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {tasks.map((task) => {
                    const mySub = submissions.find((s) => s.task_id === task.id)
                    return (
                      <div
                        key={task.id}
                        className="flex flex-col rounded-3xl border border-white/[0.08] bg-ink-900/90 p-5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 font-mono text-[0.65rem] text-ink-300">
                            {task.week_label}
                          </span>
                          <span className="font-mono text-xs font-semibold text-electric-300">
                            +{task.points} GigBits
                          </span>
                        </div>
                        <h3 className="mt-3 font-display text-base font-semibold text-white">{task.title}</h3>
                        <p className="mt-1.5 flex-1 text-xs leading-relaxed text-ink-400">
                          {task.description}
                        </p>
                        <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                          <span className="text-[0.7rem] text-ink-400">
                            Due: <span className="text-ink-200">{task.deadline || 'Open'}</span>
                          </span>
                          {mySub ? (
                            <StatusBadge status={mySub.status} />
                          ) : (
                            <button
                              type="button"
                              onClick={() => setProofTaskId(task.id)}
                              className="text-xs font-medium text-electric-300 hover:underline"
                            >
                              Submit Proof →
                            </button>
                          )}
                        </div>
                        {mySub?.admin_note && (
                          <p className="mt-2 rounded-lg bg-white/[0.03] p-2 text-[0.7rem] text-ink-300">
                            Admin note: {mySub.admin_note}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Proof Upload Form */}
              <form
                onSubmit={handleProofSubmit}
                className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6"
              >
                <div className="flex items-center gap-2">
                  <Upload className="size-5 text-electric-400" />
                  <h2 className="font-display text-lg font-semibold text-white">Upload Task Proof</h2>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-300">Select Task</label>
                    <select
                      required
                      value={proofTaskId}
                      onChange={(e) => setProofTaskId(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white focus:border-electric-400 focus:outline-none"
                    >
                      <option value="">Choose a weekly task...</option>
                      {tasks.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.week_label}: {t.title} (+{t.points} GigBits)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-300">Proof Link (Drive / LinkedIn / Post URL)</label>
                    <input
                      type="url"
                      value={proofUrl}
                      onChange={(e) => setProofUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-300">Or Upload Screenshot / File</label>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                      className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3 py-2 text-xs text-ink-300 file:mr-3 file:rounded-lg file:border-0 file:bg-electric-500/20 file:px-3 file:py-1 file:text-xs file:font-medium file:text-electric-200"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-300">Notes</label>
                    <input
                      type="text"
                      value={proofNote}
                      onChange={(e) => setProofNote(e.target.value)}
                      placeholder="Reach, student count, or brief summary..."
                      className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <Button type="submit" disabled={submittingProof}>
                    <Upload className="size-4" />
                    {submittingProof ? 'Submitting...' : 'Submit Proof for Verification'}
                  </Button>
                </div>
              </form>

              {/* My Submission History */}
              <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
                <h3 className="font-display text-base font-semibold text-white">Submission Status History</h3>
                {submissions.length === 0 ? (
                  <p className="mt-3 text-xs text-ink-400">No submissions yet.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {submissions.map((sub) => {
                      const task = tasks.find((t) => t.id === sub.task_id)
                      return (
                        <div
                          key={sub.id}
                          className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">
                              {task?.title || 'Task Submission'}
                            </p>
                            <p className="mt-0.5 text-xs text-ink-400">{sub.proof_note || 'No notes provided'}</p>
                            {sub.proof_url && (
                              <a
                                href={sub.proof_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-xs text-electric-300 hover:underline"
                              >
                                View Proof <ExternalLink className="size-3" />
                              </a>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-3">
                            <span className="font-mono text-xs text-emerald-300">+{sub.points_awarded || 0} GigBits</span>
                            <StatusBadge status={sub.status} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= REWARDS & RULES ================= */}
          {activeTab === 'rewards' && (
            <div className="space-y-4">
              {rewards.map((r) => {
                const unlocked = myPoints >= r.points_required
                const pct = Math.min(100, Math.round((myPoints / Math.max(1, r.points_required)) * 100))
                return (
                  <div
                    key={r.id}
                    className={cn(
                      'rounded-3xl border p-5 transition sm:p-6',
                      unlocked
                        ? 'border-emerald-400/30 bg-emerald-500/[0.06]'
                        : 'border-white/[0.08] bg-ink-900/90',
                    )}
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-4">
                        <span
                          className={cn(
                            'grid size-12 shrink-0 place-items-center rounded-2xl',
                            unlocked ? 'bg-emerald-500/20 text-emerald-300' : 'bg-electric-500/10 text-electric-300',
                          )}
                        >
                          <Award className="size-6" />
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-semibold text-white">{r.title}</h3>
                            <StatusBadge status={unlocked ? 'approved' : 'pending'} label={unlocked ? 'Unlocked' : `${r.points_required} GigBits`} />
                          </div>
                          <p className="mt-1 text-sm text-ink-300">{r.description}</p>
                          <p className="mt-2 text-xs text-ink-400">
                            <span className="font-semibold text-ink-200">Rule:</span> {r.rules}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-semibold text-white">{pct}%</span>
                    </div>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className={cn('h-full rounded-full', unlocked ? 'bg-emerald-400' : 'bg-brand')}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* ================= LEADERBOARD ================= */}
          {activeTab === 'leaderboard' && (
            <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
              <h2 className="font-display text-lg font-semibold text-white">Ambassador Leaderboard</h2>
              <p className="text-xs text-ink-400">Your current rank: {myRank} with {myPoints} points</p>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.08] font-mono text-[0.65rem] tracking-wider text-ink-400 uppercase">
                      <th className="pb-3">Rank</th>
                      <th className="pb-3">Ambassador</th>
                      <th className="pb-3">College</th>
                      <th className="pb-3 text-right">GigBits</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {leaderboard.map((amb, i) => (
                      <tr key={amb.id} className={amb.id === profile?.id ? 'bg-electric-500/10' : ''}>
                        <td className="py-3 font-mono text-sm font-semibold text-electric-300">#{i + 1}</td>
                        <td className="py-3">
                          <span className="font-medium text-white">
                            {amb.full_name} {amb.id === profile?.id && <span className="text-xs text-electric-300">(You)</span>}
                          </span>
                        </td>
                        <td className="py-3 text-ink-300">{amb.college || '—'}</td>
                        <td className="py-3 text-right font-mono font-semibold text-white">{amb.points || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= ANNOUNCEMENTS ================= */}
          {activeTab === 'announcements' && (
            <div className="space-y-4">
              {announcements.map((a) => (
                <div key={a.id} className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-white">{a.title}</h3>
                    <StatusBadge status={a.priority} />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-300">{a.body}</p>
                  <p className="mt-3 font-mono text-[0.65rem] text-ink-500">
                    Posted {String(a.created_at || '').slice(0, 10)} · Audience: {a.audience}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* ================= CERTIFICATES ================= */}
          {activeTab === 'certificates' && (
            <div>
              {certificates.length === 0 ? (
                <EmptyState
                  icon={FileBadge2}
                  title="No certificates issued yet"
                  description="Complete your milestones and approved tasks to unlock your official GigTrix certificate."
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6"
                    >
                      <span className="inline-flex rounded-full bg-electric-500/10 px-2.5 py-0.5 font-mono text-[0.65rem] text-electric-300">
                        {cert.category}
                      </span>
                      <h3 className="mt-3 font-display text-lg font-semibold text-white">{cert.title}</h3>
                      <p className="mt-1 font-mono text-xs text-ink-400">
                        ID: {cert.certificate_code} · Issued {cert.issue_date}
                      </p>
                      <Button size="sm" className="mt-5" onClick={() => setSelectedCert(cert)}>
                        <Download className="size-4" />
                        Preview &amp; Download Certificate
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= PROFILE ================= */}
          {activeTab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="mx-auto max-w-2xl rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center gap-5 border-b border-white/[0.07] pb-6">
                <div className="relative">
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name}
                      className="size-20 rounded-2xl object-cover ring-2 ring-electric-400/40"
                    />
                  ) : (
                    <div className="grid size-20 place-items-center rounded-2xl bg-brand font-display text-2xl font-bold text-white">
                      {(profile?.full_name || 'A').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <label className="absolute -right-2 -bottom-2 grid size-8 cursor-pointer place-items-center rounded-full border border-white/15 bg-ink-800 text-white shadow-lg hover:bg-electric-500">
                    <Camera className="size-4" />
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold text-white">{profile?.full_name}</h2>
                  <p className="text-xs text-ink-400">{profile?.email}</p>
                  <p className="mt-1 font-mono text-xs text-electric-300">Referral Code: {referralCode}</p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-300">Full Name</label>
                  <input
                    required
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white focus:border-electric-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-300">College</label>
                  <input
                    required
                    type="text"
                    value={editCollege}
                    onChange={(e) => setEditCollege(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white focus:border-electric-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-300">Academic Year</label>
                  <select
                    value={editYear}
                    onChange={(e) => setEditYear(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white focus:border-electric-400 focus:outline-none"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium text-ink-300">Short Bio</label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white focus:border-electric-400 focus:outline-none"
                />
              </div>

              <div className="mt-6">
                <Button type="submit" disabled={savingProfile}>
                  {savingProfile ? 'Saving...' : 'Save Profile Changes'}
                </Button>
              </div>
            </form>
          )}
        </>
      )}

      <CertificateModal certificate={selectedCert} onClose={() => setSelectedCert(null)} />
    </DashboardShell>
  )
}
