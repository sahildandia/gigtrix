import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Award, Database, Home, LayoutDashboard, LogOut, Menu, RotateCcw, ShieldCheck, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { isSupabaseConfigured } from '../../lib/supabase'
import { resetDemoDB } from '../../lib/dataService'
import { cn } from '../../lib/cn'
import { Logo } from '../ui/Logo'

export function DashboardShell({
  title,
  subtitle,
  roleLabel,
  roleBadgeClass = 'border-electric-400/30 bg-electric-500/10 text-electric-300',
  navItems,
  activeTab,
  onTabChange,
  onRefresh,
  headerActions,
  children,
}) {
  const { profile, signOut, demoSignInAsRole } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const handleSwitchDemo = async (role) => {
    await demoSignInAsRole(role)
    navigate(`/dashboard/${role}`)
  }

  const handleResetDemo = () => {
    resetDemoDB()
    if (onRefresh) onRefresh()
  }

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
        <Link to="/" className="inline-flex">
          <Logo markClassName="size-8" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="grid size-8 place-items-center rounded-lg text-ink-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Role & User Pill */}
      <div className="mx-3 mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3">
        <div className="flex items-center gap-3">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="size-10 shrink-0 rounded-xl object-cover ring-1 ring-white/15"
            />
          ) : (
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand font-display text-sm font-semibold text-white">
              {(profile?.full_name || 'G').slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-white">
              {profile?.full_name || 'Member'}
            </p>
            <p className="truncate text-[0.7rem] text-ink-400">{profile?.college || profile?.email}</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[0.62rem] font-medium uppercase tracking-wider',
              roleBadgeClass,
            )}
          >
            {roleLabel}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[0.6rem] text-ink-400">
            <Database className={cn('size-2.5', isSupabaseConfigured ? 'text-emerald-400' : 'text-amber-400')} />
            {isSupabaseConfigured ? 'Live' : 'Demo'}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTabChange(item.id)
                setSidebarOpen(false)
              }}
              className={cn(
                'flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all',
                active
                  ? 'bg-brand text-white shadow-glow'
                  : 'text-ink-300 hover:bg-white/[0.06] hover:text-white',
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="size-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 font-mono text-[0.65rem] font-semibold',
                    active ? 'bg-white/25 text-white' : 'bg-electric-500/20 text-electric-300',
                  )}
                >
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Demo switcher */}
      {!isSupabaseConfigured && (
        <div className="mx-3 mb-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[0.6rem] tracking-wider text-ink-400 uppercase">
              Switch Demo View
            </span>
            <button
              type="button"
              onClick={handleResetDemo}
              title="Reset demo data"
              className="text-ink-500 hover:text-ink-200"
            >
              <RotateCcw className="size-3" />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1">
            {['ambassador', 'student', 'admin'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleSwitchDemo(r)}
                className={cn(
                  'rounded-lg px-1.5 py-1.5 text-[0.65rem] font-medium capitalize transition',
                  profile?.role === r
                    ? 'bg-white/15 text-white'
                    : 'bg-white/[0.03] text-ink-400 hover:bg-white/[0.08] hover:text-white',
                )}
              >
                {r === 'ambassador' ? 'Amb.' : r}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Footer links */}
      <div className="space-y-1 border-t border-white/[0.07] p-3">
        {profile?.role === 'admin' && pathname !== '/dashboard/admin' && (
          <Link
            to="/dashboard/admin"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20 hover:text-white"
          >
            <ShieldCheck className="size-4" />
            Student Admin
          </Link>
        )}
        {profile?.role === 'admin' && pathname !== '/dashboard/admin/ambassadors' && (
          <Link
            to="/dashboard/admin/ambassadors"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl border border-electric-400/25 bg-electric-500/10 px-3.5 py-2 text-sm font-medium text-electric-300 transition hover:bg-electric-500/20 hover:text-white"
          >
            <Award className="size-4" />
            Ambassador Admin
          </Link>
        )}
        {profile?.role === 'ambassador' && pathname !== '/dashboard/ambassador' && (
          <Link
            to="/dashboard/ambassador"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl border border-electric-400/25 bg-electric-500/10 px-3.5 py-2 text-sm font-medium text-electric-300 transition hover:bg-electric-500/20 hover:text-white"
          >
            <Award className="size-4" />
            Ambassador Dashboard
          </Link>
        )}
        {pathname === '/dashboard/ambassador' && (
          <Link
            to="/dashboard/student"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-sky-300 transition hover:bg-sky-500/10 hover:text-sky-200"
          >
            <LayoutDashboard className="size-4" />
            Student Dashboard
          </Link>
        )}
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-ink-400 transition hover:bg-white/[0.05] hover:text-white"
        >
          <Home className="size-4" />
          Back to Website
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200"
        >
          <LogOut className="size-4" />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-clip bg-ink-950 text-white">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/[0.07] bg-ink-900/95 lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-white/10 bg-ink-900">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 border-b border-white/[0.07] bg-ink-950/85 px-3.5 py-3 backdrop-blur-xl sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-3.5 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-semibold tracking-tight text-white sm:text-xl">
                {title}
              </h1>
              {subtitle && <p className="hidden truncate text-xs text-ink-400 sm:block">{subtitle}</p>}
            </div>
          </div>
          <div className="flex min-w-0 max-w-full shrink-0 items-center gap-2">{headerActions}</div>
        </header>

        {!isSupabaseConfigured && (
          <div className="border-b border-amber-500/20 bg-amber-500/[0.08] px-4 py-2 text-xs text-amber-200 sm:px-6 lg:px-8">
            <span className="font-semibold">Demo Mode:</span> Changes persist locally in your browser. Add{' '}
            <code className="rounded bg-black/30 px-1 py-0.5 text-[0.7rem]">VITE_SUPABASE_URL</code> and{' '}
            <code className="rounded bg-black/30 px-1 py-0.5 text-[0.7rem]">VITE_SUPABASE_ANON_KEY</code> to{' '}
            <code className="rounded bg-black/30 px-1 py-0.5 text-[0.7rem]">.env</code> and run{' '}
            <code className="rounded bg-black/30 px-1 py-0.5 text-[0.7rem]">supabase/schema.sql</code> to go live.
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-3.5 py-5 sm:px-6 sm:py-6 lg:px-8">{children}</main>
      </div>
    </div>
  )
}
