import {
  BookOpen,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CodeXml,
  Cpu,
  GitBranch,
  GraduationCap,
  Handshake,
  Megaphone,
  Network,
  Presentation,
  Rocket,
  Sparkles,
  Ticket,
  Trophy,
  Users,
} from 'lucide-react'

/** Maps content-friendly keys (used in src/data) to Lucide icons. */
const registry = {
  trophy: Trophy,
  presentation: Presentation,
  ticket: Ticket,
  briefcase: BriefcaseBusiness,
  network: Network,
  git: GitBranch,
  handshake: Handshake,
  book: BookOpen,
  users: Users,
  graduation: GraduationCap,
  rocket: Rocket,
  cpu: Cpu,
  code: CodeXml,
  building: Building2,
  calendar: CalendarDays,
  sparkles: Sparkles,
  megaphone: Megaphone,
}

export function Icon({ name, ...props }) {
  const Cmp = registry[name] ?? Sparkles
  return <Cmp aria-hidden="true" {...props} />
}
