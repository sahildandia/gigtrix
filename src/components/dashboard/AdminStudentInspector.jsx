import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  Award,
  ExternalLink,
  Eye,
  FileBadge2,
  FolderGit2,
  MessageCircle,
  Search,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react'
import { EmptyState, StatCard, StatusBadge } from './StatusBadge'
import { Button } from '../ui/Button'

export function AdminStudentInspector({
  students = [],
  certificates = [],
  applications = [],
  onOpenAmbassadorAdmin,
  onPreviewCert,
}) {
  const [selectedId, setSelectedId] = useState(null)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return students
    return students.filter((s) =>
      `${s.full_name} ${s.email} ${s.college} ${s.whatsapp || ''} ${s.year || ''}`
        .toLowerCase()
        .includes(q),
    )
  }, [students, query])

  const selected = useMemo(
    () => students.find((s) => s.id === selectedId) || null,
    [students, selectedId],
  )

  if (selected) {
    const myCerts = certificates.filter((c) => c.user_id === selected.id)
    const myApps = applications.filter((a) => a.user_id === selected.id)
    const skills = Array.isArray(selected.skills) ? selected.skills : []
    const projects = Array.isArray(selected.projects) ? selected.projects : []
    const badges = Array.isArray(selected.badges) ? selected.badges : []
    const waDigits = String(selected.whatsapp || '').replace(/[^\d]/g, '')

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-ink-300 transition hover:bg-white/[0.08] hover:text-white"
        >
          <ArrowLeft className="size-3.5" />
          Back to All Students
        </button>

        {/* Profile Header */}
        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-brand font-display text-2xl font-semibold text-white">
              {selected.avatar_url ? (
                <img src={selected.avatar_url} alt={selected.full_name} className="size-full object-cover" />
              ) : (
                (selected.full_name || 'S').charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-semibold text-white">
                  {selected.full_name || 'Unnamed Student'}
                </h2>
                <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[0.65rem] text-sky-300 uppercase">
                  Student
                </span>
                {selected.referral_code && (
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[0.65rem] text-ink-300">
                    {selected.referral_code}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-ink-300">
                {selected.email} · {selected.college || 'College unspecified'} · {selected.year || '—'}
              </p>
              {selected.bio && <p className="mt-2 max-w-2xl text-xs leading-relaxed text-ink-400">{selected.bio}</p>}
              <p className="mt-2 font-mono text-[0.65rem] text-ink-500">
                Joined: {String(selected.created_at || '').slice(0, 10) || '—'}
                {selected.referred_by ? ` · Referred by: ${selected.referred_by}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {waDigits && (
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
              >
                <MessageCircle className="size-4" />
                {selected.whatsapp}
              </a>
            )}
            {selected.linkedin_url && (
              <a
                href={selected.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-ink-200 hover:bg-white/10"
              >
                LinkedIn <ExternalLink className="size-3.5" />
              </a>
            )}
            {selected.github_url && (
              <a
                href={selected.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-ink-200 hover:bg-white/10"
              >
                GitHub <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Stat Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Trophy} label="Total GigBits" value={selected.points || 0} />
          <StatCard icon={FileBadge2} label="Certificates" value={myCerts.length} />
          <StatCard icon={Sparkles} label="Skills" value={skills.length} />
          <StatCard icon={FolderGit2} label="Projects" value={projects.length} />
        </div>

        {/* Skills & Badges */}
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
            <h3 className="font-display text-base font-semibold text-white">Skills ({skills.length})</h3>
            {skills.length === 0 ? (
              <p className="mt-2 text-xs text-ink-400">No skills added yet.</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {skills.map((sk) => (
                  <span key={sk} className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs text-ink-200">
                    {sk}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
            <h3 className="font-display text-base font-semibold text-white">Badges ({badges.length})</h3>
            {badges.length === 0 ? (
              <p className="mt-2 text-xs text-ink-400">No badges earned yet.</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {badges.map((b) => (
                  <span key={b} className="rounded-full border border-electric-400/25 bg-electric-500/10 px-3 py-1 text-xs text-electric-300">
                    {b}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Projects */}
        <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
          <h3 className="font-display text-base font-semibold text-white">Projects ({projects.length})</h3>
          {projects.length === 0 ? (
            <p className="mt-2 text-xs text-ink-400">No projects added yet.</p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {projects.map((p, i) => (
                <div key={`${p.name}-${i}`} className="rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-white">{p.name || 'Untitled Project'}</p>
                    {p.url && (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-electric-300 hover:text-electric-200"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    )}
                  </div>
                  {p.description && <p className="mt-1 text-xs text-ink-400">{p.description}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ambassador Applications */}
        <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
          <h3 className="font-display text-base font-semibold text-white">
            Ambassador Applications ({myApps.length})
          </h3>
          {myApps.length === 0 ? (
            <p className="mt-2 text-xs text-ink-400">This student has not applied for Campus Ambassador.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {myApps.map((app) => (
                <div key={app.id} className="rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={app.status} />
                    <span className="font-mono text-[0.65rem] text-ink-400">
                      {String(app.created_at || '').slice(0, 10)}
                    </span>
                    {app.whatsapp && (
                      <span className="font-mono text-[0.65rem] text-emerald-300">{app.whatsapp}</span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-ink-300">{app.motivation}</p>
                  {(app.clubs || app.events_led) && (
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-ink-400">
                      {app.clubs && <span><strong className="text-ink-200">Clubs:</strong> {app.clubs}</span>}
                      {app.events_led && <span><strong className="text-ink-200">Events Led:</strong> {app.events_led}</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Certificates */}
        <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
          <h3 className="font-display text-base font-semibold text-white">
            Certificates ({myCerts.length})
          </h3>
          {myCerts.length === 0 ? (
            <p className="mt-2 text-xs text-ink-400">No certificates issued yet.</p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {myCerts.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4">
                  <div>
                    <p className="text-sm font-medium text-white">{c.title}</p>
                    <p className="font-mono text-[0.65rem] text-ink-400">
                      {c.certificate_code} · {c.issue_date}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPreviewCert?.(c)}
                    className="rounded-lg border border-white/10 bg-white/5 p-2 text-ink-300 hover:text-white"
                  >
                    <Eye className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Registered Students ({filtered.length})
          </h2>
          <p className="text-xs text-ink-400">
            Click Inspect on any student to view full profile, WhatsApp, skills, projects &amp; history.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student, college..."
              className="w-full rounded-xl border border-white/10 bg-ink-950/70 py-2 pr-3 pl-9 text-xs text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
            />
          </div>
          <Button size="sm" variant="glass" onClick={onOpenAmbassadorAdmin}>
            <Award className="size-4 text-electric-400" />
            Open Ambassador Admin
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5">
          <EmptyState icon={Users} title="No matching students" />
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] font-mono text-[0.65rem] tracking-wider text-ink-400 uppercase">
                <th className="pb-3">Student</th>
                <th className="pb-3">WhatsApp</th>
                <th className="pb-3">College</th>
                <th className="pb-3">Year</th>
                <th className="pb-3">GigBits</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filtered.map((s) => {
                const waDigits = String(s.whatsapp || '').replace(/[^\d]/g, '')
                return (
                  <tr key={s.id} className="hover:bg-white/[0.02]">
                    <td className="py-3">
                      <p className="font-medium text-white">{s.full_name}</p>
                      <p className="text-xs text-ink-400">{s.email}</p>
                    </td>
                    <td className="py-3 font-mono text-xs text-emerald-300">
                      {waDigits ? (
                        <a
                          href={`https://wa.me/${waDigits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline"
                        >
                          {s.whatsapp}
                        </a>
                      ) : (
                        <span className="text-ink-500">—</span>
                      )}
                    </td>
                    <td className="py-3 text-xs text-ink-300">{s.college || '—'}</td>
                    <td className="py-3 text-xs text-ink-300">{s.year || '—'}</td>
                    <td className="py-3 font-mono text-sm text-white">{s.points || 0}</td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(s.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-electric-400/30 bg-electric-500/10 px-2.5 py-1 text-xs font-medium text-electric-300 hover:bg-electric-500/20"
                      >
                        <Eye className="size-3.5" /> Inspect
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
