import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Award,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Camera,
  CheckCircle2,
  Compass,
  Download,
  ExternalLink,
  FileBadge2,
  FolderGit2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Trophy,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  fetchCertificates,
  fetchOpportunities,
  fetchProfiles,
  fetchSavedOpportunityIds,
  toggleSavedOpportunity,
  updateProfile,
  uploadAsset,
} from '../lib/dataService'
import { cn } from '../lib/cn'
import { DashboardShell } from '../components/dashboard/DashboardShell'
import { ApplyAmbassadorTab } from '../components/dashboard/ApplyAmbassadorTab'
import { CertificateModal } from '../components/dashboard/CertificateModal'
import { EmptyState, StatCard } from '../components/dashboard/StatusBadge'
import { Button } from '../components/ui/Button'

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'internship', label: 'Internships' },
  { id: 'hackathon', label: 'Hackathons' },
  { id: 'scholarship', label: 'Scholarships' },
  { id: 'workshop', label: 'Workshops' },
  { id: 'event', label: 'Events' },
  { id: 'saved', label: 'Saved' },
]

export function StudentDashboard() {
  const { profile, refreshProfile } = useAuth()
  const [activeTab, setActiveTab] = useState('opportunities')
  const [opportunities, setOpportunities] = useState([])
  const [savedIds, setSavedIds] = useState([])
  const [certificates, setCertificates] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState('')
  const [selectedCert, setSelectedCert] = useState(null)

  // Search & filter
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')

  // Profile / Skills / Projects state
  const [editName, setEditName] = useState('')
  const [editCollege, setEditCollege] = useState('')
  const [editYear, setEditYear] = useState('')
  const [editBio, setEditBio] = useState('')
  const [newSkill, setNewSkill] = useState('')
  const [projName, setProjName] = useState('')
  const [projDesc, setProjDesc] = useState('')
  const [projUrl, setProjUrl] = useState('')
  const [saving, setSaving] = useState(false)

  const notify = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const loadAll = useCallback(async () => {
    if (!profile?.id) return
    setLoading(true)
    try {
      const results = await Promise.allSettled([
        fetchOpportunities(),
        fetchSavedOpportunityIds(profile.id),
        fetchCertificates(profile.id),
        fetchProfiles(),
      ])
      const [rOpps, rSaved, rCerts, rProfiles] = results
      if (rOpps.status === 'fulfilled') setOpportunities(rOpps.value)
      if (rSaved.status === 'fulfilled') setSavedIds(rSaved.value)
      if (rCerts.status === 'fulfilled') setCertificates(rCerts.value)
      if (rProfiles.status === 'fulfilled') {
        setLeaderboard(
          (rProfiles.value || [])
            .filter((p) => p.role !== 'admin')
            .sort((a, b) => (b.points || 0) - (a.points || 0)),
        )
      }
    } finally {
      setLoading(false)
    }
  }, [profile?.id])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  useEffect(() => {
    if (!profile) return
    setEditName(profile.full_name || '')
    setEditCollege(profile.college || '')
    setEditYear(profile.year || '2nd Year')
    setEditBio(profile.bio || '')
  }, [profile])

  const filteredOpps = useMemo(() => {
    const q = search.trim().toLowerCase()
    return opportunities.filter((o) => {
      if (category === 'saved' && !savedIds.includes(o.id)) return false
      if (category !== 'all' && category !== 'saved' && o.category !== category) return false
      if (!q) return true
      const hay = `${o.title} ${o.organization} ${o.description} ${(o.tags || []).join(' ')}`.toLowerCase()
      return hay.includes(q)
    })
  }, [opportunities, savedIds, search, category])

  const handleToggleSave = async (oppId) => {
    if (!profile?.id) return
    const isSaved = savedIds.includes(oppId)
    try {
      await toggleSavedOpportunity(profile.id, oppId, isSaved)
      setSavedIds((prev) => (isSaved ? prev.filter((id) => id !== oppId) : [...prev, oppId]))
      notify(isSaved ? 'Removed from saved.' : 'Opportunity saved!')
    } catch (err) {
      notify(err?.message || 'Could not update bookmark.')
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!profile?.id) return
    setSaving(true)
    try {
      await updateProfile(profile.id, {
        full_name: editName.trim(),
        college: editCollege.trim(),
        year: editYear,
        bio: editBio.trim(),
      })
      await refreshProfile()
      notify('Profile updated!')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !profile?.id) return
    const url = await uploadAsset('avatars', profile.id, file)
    await updateProfile(profile.id, { avatar_url: url })
    await refreshProfile()
    notify('Photo updated!')
  }

  const handleAddSkill = async (e) => {
    e.preventDefault()
    const skill = newSkill.trim()
    if (!skill || !profile?.id) return
    const current = Array.isArray(profile.skills) ? profile.skills : []
    if (current.includes(skill)) return
    await updateProfile(profile.id, { skills: [...current, skill] })
    setNewSkill('')
    await refreshProfile()
    notify('Skill added!')
  }

  const handleRemoveSkill = async (skill) => {
    if (!profile?.id) return
    const next = (profile.skills || []).filter((s) => s !== skill)
    await updateProfile(profile.id, { skills: next })
    await refreshProfile()
  }

  const handleAddProject = async (e) => {
    e.preventDefault()
    if (!projName.trim() || !profile?.id) return
    const current = Array.isArray(profile.projects) ? profile.projects : []
    const next = [
      ...current,
      { id: `proj-${Date.now()}`, name: projName.trim(), desc: projDesc.trim(), url: projUrl.trim() },
    ]
    await updateProfile(profile.id, { projects: next })
    setProjName('')
    setProjDesc('')
    setProjUrl('')
    await refreshProfile()
    notify('Project added to portfolio!')
  }

  const handleDeleteProject = async (projId) => {
    if (!profile?.id) return
    const next = (profile.projects || []).filter((p) => p.id !== projId)
    await updateProfile(profile.id, { projects: next })
    await refreshProfile()
  }

  const skills = Array.isArray(profile?.skills) ? profile.skills : []
  const projects = Array.isArray(profile?.projects) ? profile.projects : []
  const badges = Array.isArray(profile?.badges) ? profile.badges : []

  const navItems = [
    { id: 'opportunities', label: 'Opportunities', icon: Compass, badge: opportunities.length },
    { id: 'saved', label: 'Saved Items', icon: Bookmark, badge: savedIds.length },
    { id: 'achievements', label: 'Leaderboard', icon: Trophy },
    { id: 'certificates', label: 'Certificates', icon: FileBadge2, badge: certificates.length },
    {
      id: 'ambassador',
      label: profile?.role === 'ambassador' ? 'Ambassador Hub' : 'Apply Ambassador',
      icon: Award,
      badge: profile?.role === 'ambassador' ? 'Active' : undefined,
    },
    { id: 'profile', label: 'Profile & Projects', icon: User },
  ]

  return (
    <DashboardShell
      title="Student Dashboard"
      subtitle={`Discover internships, hackathons, scholarships, workshops & track your growth`}
      roleLabel="Student Member"
      roleBadgeClass="border-sky-400/30 bg-sky-500/10 text-sky-300"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(tab) => {
        setActiveTab(tab)
        if (tab === 'saved') setCategory('saved')
        if (tab === 'opportunities' && category === 'saved') setCategory('all')
      }}
      onRefresh={loadAll}
    >
      {toast && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200">
          <CheckCircle2 className="size-4 shrink-0" />
          {toast}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-2xl bg-white/[0.04]" />
          ))}
        </div>
      ) : (
        <>
          {/* ================= OPPORTUNITIES & SAVED ================= */}
          {(activeTab === 'opportunities' || activeTab === 'saved') && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard icon={Briefcase} label="Live Opportunities" value={opportunities.length} />
                <StatCard
                  icon={BookmarkCheck}
                  label="Saved by You"
                  value={savedIds.length}
                  accent="text-sky-300 bg-sky-500/10 border-sky-400/20"
                />
                <StatCard
                  icon={Trophy}
                  label="My GigBits"
                  value={profile?.points || 0}
                  accent="text-emerald-300 bg-emerald-500/10 border-emerald-400/20"
                />
              </div>

              {/* Search + Category Filter */}
              <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-ink-900/80 p-4 md:flex-row md:items-center md:justify-between">
                <div className="relative flex-1 md:max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search internships, hackathons, skills..."
                    className="w-full rounded-xl border border-white/10 bg-ink-950/70 py-2 pr-3.5 pl-10 text-sm text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={cn(
                        'rounded-full px-3 py-1.5 text-xs font-medium transition',
                        category === c.id
                          ? 'bg-brand text-white shadow-glow'
                          : 'border border-white/10 bg-white/[0.04] text-ink-300 hover:bg-white/[0.08] hover:text-white',
                      )}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOpps.length === 0 ? (
                <EmptyState
                  icon={Compass}
                  title="No matching opportunities"
                  description="Try clearing your search filter or check another category."
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredOpps.map((opp) => {
                    const isSaved = savedIds.includes(opp.id)
                    return (
                      <div
                        key={opp.id}
                        className="flex flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/90 transition hover:border-electric-400/30"
                      >
                        {opp.banner_url && (
                          <div className="h-40 w-full overflow-hidden border-b border-white/[0.06] bg-ink-950">
                            <img
                              src={opp.banner_url}
                              alt={opp.title}
                              className="h-full w-full object-cover transition duration-500 hover:scale-105"
                            />
                          </div>
                        )}
                        <div className="flex flex-1 flex-col p-5">
                          <div className="flex items-start justify-between gap-2">
                          <span className="rounded-full border border-electric-400/25 bg-electric-500/10 px-2.5 py-0.5 font-mono text-[0.65rem] font-medium text-electric-300 capitalize">
                            {opp.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleSave(opp.id)}
                            aria-label={isSaved ? 'Remove bookmark' : 'Save opportunity'}
                            className={cn(
                              'grid size-8 place-items-center rounded-lg border transition',
                              isSaved
                                ? 'border-sky-400/40 bg-sky-500/15 text-sky-300'
                                : 'border-white/10 bg-white/[0.03] text-ink-400 hover:text-white',
                            )}
                          >
                            {isSaved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
                          </button>
                        </div>

                        <h3 className="mt-3 font-display text-base font-semibold text-white">{opp.title}</h3>
                        <p className="text-xs font-medium text-ink-300">
                          {opp.organization} · {opp.mode}
                        </p>
                        <p className="mt-2 flex-1 text-xs leading-relaxed text-ink-400">{opp.description}</p>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {(opp.tags || []).map((t) => (
                            <span key={t} className="rounded-md bg-white/[0.05] px-2 py-0.5 font-mono text-[0.62rem] text-ink-300">
                              {t}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3.5">
                          <div>
                            <p className="font-mono text-xs font-semibold text-emerald-300">
                              {opp.stipend_or_prize || 'Free'}
                            </p>
                            {opp.deadline && (
                              <p className="text-[0.65rem] text-ink-500">Due {opp.deadline}</p>
                            )}
                          </div>
                          <Button size="sm" href={opp.apply_url}>
                            Apply
                            <ExternalLink className="size-3.5" />
                          </Button>
                        </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= LEADERBOARD ================= */}
          {activeTab === 'achievements' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard icon={Trophy} label="Total GigBits" value={profile?.points || 0} />
                <StatCard
                  icon={Sparkles}
                  label="Badges Earned"
                  value={badges.length}
                  accent="text-plasma-300 bg-plasma-500/10 border-plasma-400/20"
                />
                <StatCard
                  icon={FileBadge2}
                  label="Certificates"
                  value={certificates.length}
                  accent="text-emerald-300 bg-emerald-500/10 border-emerald-400/20"
                />
              </div>

              <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-white">Community Leaderboard</h2>
                    <p className="text-xs text-ink-400">Ranked by verified GigBits across GigTrix members.</p>
                  </div>
                  <span className="rounded-full border border-electric-400/25 bg-electric-500/10 px-3 py-1 font-mono text-[0.68rem] text-electric-300">
                    Your Rank: {leaderboard.findIndex((p) => p.id === profile?.id) >= 0 ? `#${leaderboard.findIndex((p) => p.id === profile?.id) + 1}` : '—'}
                  </span>
                </div>
                {leaderboard.length === 0 ? (
                  <p className="mt-4 text-xs text-ink-400">No members ranked yet.</p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[500px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-white/[0.08] font-mono text-[0.65rem] tracking-wider text-ink-400 uppercase">
                          <th className="pb-2.5">Rank</th>
                          <th className="pb-2.5">Member</th>
                          <th className="pb-2.5">College</th>
                          <th className="pb-2.5 text-right">GigBits</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05]">
                        {leaderboard.map((member, idx) => {
                          const isMe = member.id === profile?.id
                          return (
                            <tr key={member.id} className={cn(isMe && 'bg-electric-500/[0.06]')}>
                              <td className="py-3 font-mono text-xs font-semibold text-ink-300">#{idx + 1}</td>
                              <td className="py-3">
                                <p className="font-medium text-white">
                                  {member.full_name || 'Member'}
                                  {isMe && (
                                    <span className="ml-2 rounded-full bg-electric-500/20 px-2 py-0.5 font-mono text-[0.6rem] text-electric-300">
                                      You
                                    </span>
                                  )}
                                </p>
                              </td>
                              <td className="py-3 text-xs text-ink-300">{member.college || '—'}</td>
                              <td className="py-3 text-right font-mono text-sm font-semibold text-emerald-300">
                                {member.points || 0}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
                <h2 className="font-display text-lg font-semibold text-white">Earned Badges</h2>
                {badges.length === 0 ? (
                  <p className="mt-3 text-xs text-ink-400">
                    Join workshops, complete challenges, and engage in the community to earn badges.
                  </p>
                ) : (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {badges.map((badge) => (
                      <div
                        key={badge}
                        className="flex items-center gap-3 rounded-2xl border border-electric-400/20 bg-electric-500/[0.06] p-4"
                      >
                        <span className="grid size-10 place-items-center rounded-xl bg-brand text-white shadow-glow">
                          <Award className="size-5" />
                        </span>
                        <div>
                          <p className="font-display text-sm font-semibold text-white">{badge}</p>
                          <p className="text-[0.68rem] text-ink-400">Verified GigTrix Badge</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= CERTIFICATES ================= */}
          {activeTab === 'certificates' && (
            <div>
              {certificates.length === 0 ? (
                <EmptyState
                  icon={FileBadge2}
                  title="No certificates yet"
                  description="Attend GigTrix workshops or hackathons to receive downloadable certificates here."
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {certificates.map((cert) => (
                    <div key={cert.id} className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
                      <span className="inline-flex rounded-full bg-sky-500/10 px-2.5 py-0.5 font-mono text-[0.65rem] text-sky-300">
                        {cert.category}
                      </span>
                      <h3 className="mt-3 font-display text-lg font-semibold text-white">{cert.title}</h3>
                      <p className="mt-1 font-mono text-xs text-ink-400">
                        ID: {cert.certificate_code} · Issued {cert.issue_date}
                      </p>
                      <Button size="sm" className="mt-5" onClick={() => setSelectedCert(cert)}>
                        <Download className="size-4" />
                        Preview &amp; Download PNG
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= PROFILE, SKILLS & PROJECTS ================= */}
          {activeTab === 'profile' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSaveProfile}
                className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6 lg:col-span-5"
              >
                <div className="flex items-center gap-4 border-b border-white/[0.07] pb-5">
                  <div className="relative">
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={profile.full_name}
                        className="size-16 rounded-2xl object-cover ring-2 ring-sky-400/40"
                      />
                    ) : (
                      <div className="grid size-16 place-items-center rounded-2xl bg-brand font-display text-xl font-bold text-white">
                        {(profile?.full_name || 'S').slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <label className="absolute -right-1.5 -bottom-1.5 grid size-7 cursor-pointer place-items-center rounded-full border border-white/15 bg-ink-800 text-white hover:bg-electric-500">
                      <Camera className="size-3.5" />
                      <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                    </label>
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-lg font-semibold text-white">{profile?.full_name}</h2>
                    <p className="truncate text-xs text-ink-400">{profile?.email}</p>
                  </div>
                </div>

                <div className="mt-5 space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-300">Full Name</label>
                    <input
                      required
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white focus:border-electric-400 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink-300">College</label>
                      <input
                        type="text"
                        value={editCollege}
                        onChange={(e) => setEditCollege(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3 py-2 text-sm text-white focus:border-electric-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink-300">Year</label>
                      <select
                        value={editYear}
                        onChange={(e) => setEditYear(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3 py-2 text-sm text-white focus:border-electric-400 focus:outline-none"
                      >
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                        <option value="3rd Year">3rd Year</option>
                        <option value="4th Year">4th Year</option>
                        <option value="Postgraduate">Postgraduate</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-300">Bio</label>
                    <textarea
                      rows={3}
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white focus:border-electric-400 focus:outline-none"
                    />
                  </div>
                  <Button type="submit" size="sm" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Profile'}
                  </Button>
                </div>
              </form>

              <div className="space-y-6 lg:col-span-7">
                {/* Skills */}
                <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
                  <h3 className="font-display text-base font-semibold text-white">Skills</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {skills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs text-white"
                      >
                        {s}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(s)}
                          className="text-ink-400 hover:text-rose-300"
                          aria-label={`Remove ${s}`}
                        >
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <form onSubmit={handleAddSkill} className="mt-4 flex gap-2">
                    <input
                      type="text"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      placeholder="Add skill (e.g. TypeScript, Figma)..."
                      className="flex-1 rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                    />
                    <Button type="submit" size="sm">
                      <Plus className="size-4" /> Add
                    </Button>
                  </form>
                </div>

                {/* Projects */}
                <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
                  <div className="flex items-center gap-2">
                    <FolderGit2 className="size-5 text-electric-400" />
                    <h3 className="font-display text-base font-semibold text-white">Projects Portfolio</h3>
                  </div>

                  <div className="mt-4 space-y-3">
                    {projects.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4"
                      >
                        <div>
                          <p className="font-display text-sm font-semibold text-white">{p.name}</p>
                          <p className="mt-0.5 text-xs text-ink-400">{p.desc}</p>
                          {p.url && (
                            <a
                              href={p.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-flex items-center gap-1 text-xs text-electric-300 hover:underline"
                            >
                              View Project <ExternalLink className="size-3" />
                            </a>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(p.id)}
                          className="text-ink-500 hover:text-rose-400"
                          aria-label="Delete project"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAddProject} className="mt-4 space-y-2.5 border-t border-white/[0.06] pt-4">
                    <input
                      required
                      type="text"
                      value={projName}
                      onChange={(e) => setProjName(e.target.value)}
                      placeholder="Project name"
                      className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={projDesc}
                      onChange={(e) => setProjDesc(e.target.value)}
                      placeholder="Short description"
                      className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={projUrl}
                        onChange={(e) => setProjUrl(e.target.value)}
                        placeholder="https://github.com/..."
                        className="flex-1 rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2 text-sm text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                      />
                      <Button type="submit" size="sm">
                        <Plus className="size-4" /> Add Project
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* ================= APPLY AS AMBASSADOR ================= */}
          {activeTab === 'ambassador' && (
            <ApplyAmbassadorTab profile={profile} onNotify={notify} />
          )}
        </>
      )}

      <CertificateModal certificate={selectedCert} onClose={() => setSelectedCert(null)} />
    </DashboardShell>
  )
}
