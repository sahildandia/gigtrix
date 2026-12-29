import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Eye,
  FileBadge2,
  Minus,
  Plus,
  Search,
  Trophy,
  UserMinus,
  Users,
} from 'lucide-react'
import { EmptyState, StatCard, StatusBadge } from './StatusBadge'
import { Button } from '../ui/Button'

export function AdminAmbassadorInspector({
  ambassadors = [],
  referrals = [],
  submissions = [],
  tasks = [],
  certificates = [],
  duplicateEmails = new Set(),
  onAdjustPoints,
  onRemoveAmbassador,
  onPreviewCert,
}) {
  const [selectedId, setSelectedId] = useState(null)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ambassadors
    return ambassadors.filter((a) =>
      `${a.full_name} ${a.email} ${a.college} ${a.referral_code}`.toLowerCase().includes(q),
    )
  }, [ambassadors, query])

  const selected = useMemo(
    () => ambassadors.find((a) => a.id === selectedId) || null,
    [ambassadors, selectedId],
  )

  const summary = useMemo(() => {
    const ambIds = new Set(ambassadors.map((a) => a.id))
    const ambRefs = referrals.filter((r) => ambIds.has(r.ambassador_id))
    const ambSubs = submissions.filter((s) => ambIds.has(s.ambassador_id))
    return {
      totalAmbassadors: ambassadors.length,
      verifiedRefs: ambRefs.filter((r) => r.status === 'verified').length,
      totalRefs: ambRefs.length,
      approvedSubs: ambSubs.filter((s) => s.status === 'approved').length,
      pendingSubs: ambSubs.filter((s) => s.status === 'pending').length,
      totalPoints: ambassadors.reduce((sum, a) => sum + (a.points || 0), 0),
    }
  }, [ambassadors, referrals, submissions])

  // ===================== DETAIL VIEW =====================
  if (selected) {
    const myRefs = referrals.filter((r) => r.ambassador_id === selected.id)
    const mySubs = submissions.filter((s) => s.ambassador_id === selected.id)
    const myCerts = certificates.filter((c) => c.user_id === selected.id)
    const verifiedRefs = myRefs.filter((r) => r.status === 'verified').length
    const approvedSubs = mySubs.filter((s) => s.status === 'approved').length

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-ink-300 transition hover:bg-white/[0.08] hover:text-white"
        >
          <ArrowLeft className="size-3.5" />
          Back to All Ambassadors
        </button>

        {/* Profile Header Card */}
        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-brand font-display text-xl font-semibold text-white">
              {selected.avatar_url ? (
                <img src={selected.avatar_url} alt={selected.full_name} className="size-full object-cover" />
              ) : (
                (selected.full_name || 'A').charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-semibold text-white">{selected.full_name}</h2>
                <span className="rounded-full border border-electric-400/30 bg-electric-500/10 px-2.5 py-0.5 font-mono text-[0.65rem] text-electric-300">
                  {selected.referral_code || 'No Code'}
                </span>
              </div>
              <p className="mt-1 text-sm text-ink-300">
                {selected.email} · {selected.college || 'College unspecified'} · {selected.year || '—'}
              </p>
              {selected.bio && <p className="mt-1.5 text-xs text-ink-400">{selected.bio}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onAdjustPoints?.(selected.id, -10)}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-xs text-ink-200 hover:bg-white/10"
            >
              <Minus className="size-3.5" /> 10
            </button>
            <button
              type="button"
              onClick={() => onAdjustPoints?.(selected.id, 10)}
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 font-mono text-xs text-emerald-300 hover:bg-emerald-500/20"
            >
              <Plus className="size-3.5" /> 10
            </button>
            <button
              type="button"
              onClick={() => onAdjustPoints?.(selected.id, 50)}
              className="inline-flex items-center gap-1 rounded-xl border border-electric-400/25 bg-electric-500/10 px-3 py-2 font-mono text-xs text-electric-300 hover:bg-electric-500/20"
            >
              <Plus className="size-3.5" /> 50
            </button>
            <Button
              size="sm"
              variant="glass"
              onClick={() => {
                onRemoveAmbassador?.(selected.id)
                setSelectedId(null)
              }}
              className="border-rose-500/30 text-rose-300 hover:bg-rose-500/15"
            >
              <UserMinus className="size-4" /> Remove
            </Button>
          </div>
        </div>

        {/* Stat Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Trophy} label="Total GigBits" value={selected.points || 0} />
          <StatCard
            icon={Users}
            label="Referrals"
            value={`${verifiedRefs}/${myRefs.length}`}
            subtext="Verified / Total"
          />
          <StatCard
            icon={ClipboardList}
            label="Task Submissions"
            value={`${approvedSubs}/${mySubs.length}`}
            subtext="Approved / Total"
          />
          <StatCard icon={FileBadge2} label="Certificates" value={myCerts.length} />
        </div>

        {/* Referrals */}
        <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
          <h3 className="font-display text-base font-semibold text-white">
            Referrals ({myRefs.length})
          </h3>
          {myRefs.length === 0 ? (
            <p className="mt-3 text-xs text-ink-400">No referrals recorded for this ambassador yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] font-mono text-[0.65rem] tracking-wider text-ink-400 uppercase">
                    <th className="pb-2.5">Student</th>
                    <th className="pb-2.5">College</th>
                    <th className="pb-2.5">Status</th>
                    <th className="pb-2.5 text-right">GigBits</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {myRefs.map((r) => {
                    const isDup = duplicateEmails.has(String(r.referred_email || '').toLowerCase())
                    return (
                      <tr key={r.id}>
                        <td className="py-3">
                          <div className="flex items-center gap-1.5">
                            <p className="font-medium text-white">{r.referred_name}</p>
                            {isDup && <AlertTriangle className="size-3.5 text-rose-400" title="Duplicate email" />}
                          </div>
                          <p className="text-xs text-ink-400">{r.referred_email}</p>
                        </td>
                        <td className="py-3 text-xs text-ink-300">{r.college || '—'}</td>
                        <td className="py-3"><StatusBadge status={r.status} /></td>
                        <td className="py-3 text-right font-mono text-xs text-emerald-300">
                          +{r.points_awarded || 0}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Task Submissions */}
        <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
          <h3 className="font-display text-base font-semibold text-white">
            Task Submissions ({mySubs.length})
          </h3>
          {mySubs.length === 0 ? (
            <p className="mt-3 text-xs text-ink-400">No task proofs submitted yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {mySubs.map((s) => {
                const task = tasks.find((t) => t.id === s.task_id)
                return (
                  <div
                    key={s.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-white">{task?.title || 'Task'}</p>
                        <StatusBadge status={s.status} />
                      </div>
                      {s.proof_note && <p className="mt-1 text-xs text-ink-400">{s.proof_note}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      {s.proof_url && (
                        <a
                          href={s.proof_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-electric-300 hover:underline"
                        >
                          View Proof <ExternalLink className="size-3.5" />
                        </a>
                      )}
                      <span className="font-mono text-xs text-emerald-300">
                        +{s.points_awarded || 0} GigBits
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Certificates */}
        <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
          <h3 className="font-display text-base font-semibold text-white">
            Issued Certificates ({myCerts.length})
          </h3>
          {myCerts.length === 0 ? (
            <p className="mt-3 text-xs text-ink-400">No certificates issued to this ambassador yet.</p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {myCerts.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-ink-950/60 p-4"
                >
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
                    aria-label="Preview certificate"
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

  // ===================== OVERVIEW TABLE =====================
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Award} label="Active Ambassadors" value={summary.totalAmbassadors} />
        <StatCard
          icon={Users}
          label="Ambassador Referrals"
          value={`${summary.verifiedRefs}/${summary.totalRefs}`}
          subtext="Verified / Total"
        />
        <StatCard
          icon={CheckCircle2}
          label="Task Proofs"
          value={summary.approvedSubs}
          subtext={`${summary.pendingSubs} pending review`}
        />
        <StatCard icon={Trophy} label="Total GigBits Awarded" value={summary.totalPoints} />
      </div>

      <div className="rounded-3xl border border-white/[0.08] bg-ink-900/90 p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Ambassador Admin Dashboard ({filtered.length})
            </h2>
            <p className="text-xs text-ink-400">
              Dedicated control view for everything about Campus Ambassadors — referrals, task proofs, GigBits &amp; certificates.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, college, code..."
              className="w-full rounded-xl border border-white/10 bg-ink-950/70 py-2 pr-3 pl-9 text-xs text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={Award}
              title="No matching ambassadors"
              description="Approve pending applications to activate Campus Ambassadors."
            />
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] font-mono text-[0.65rem] tracking-wider text-ink-400 uppercase">
                  <th className="pb-3">Ambassador</th>
                  <th className="pb-3">College</th>
                  <th className="pb-3">Ref Code</th>
                  <th className="pb-3">Referrals</th>
                  <th className="pb-3">Tasks</th>
                  <th className="pb-3">GigBits</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filtered.map((a) => {
                  const aRefs = referrals.filter((r) => r.ambassador_id === a.id)
                  const aVer = aRefs.filter((r) => r.status === 'verified').length
                  const aSubs = submissions.filter((s) => s.ambassador_id === a.id)
                  const aApp = aSubs.filter((s) => s.status === 'approved').length
                  return (
                    <tr key={a.id} className="transition hover:bg-white/[0.02]">
                      <td className="py-3">
                        <p className="font-medium text-white">{a.full_name}</p>
                        <p className="text-xs text-ink-400">{a.email}</p>
                      </td>
                      <td className="py-3 text-xs text-ink-300">{a.college || '—'}</td>
                      <td className="py-3 font-mono text-xs text-electric-300">
                        {a.referral_code || '—'}
                      </td>
                      <td className="py-3 font-mono text-xs text-ink-200">
                        {aVer} / {aRefs.length}
                      </td>
                      <td className="py-3 font-mono text-xs text-ink-200">
                        {aApp} / {aSubs.length}
                      </td>
                      <td className="py-3 font-mono text-sm font-semibold text-white">
                        {a.points || 0}
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedId(a.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-electric-400/30 bg-electric-500/10 px-2.5 py-1 text-xs font-medium text-electric-300 hover:bg-electric-500/20"
                          >
                            <Eye className="size-3.5" /> Inspect
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveAmbassador?.(a.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                          >
                            <UserMinus className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
