import { About } from '../sections/About'
import { Community } from '../sections/Community'
import { CompanyMarquee } from '../sections/CompanyMarquee'
import { Contact } from '../sections/Contact'
import { Events } from '../sections/Events'
import { Marquee } from '../sections/Marquee'
import { Offerings } from '../sections/Offerings'
import { Partnerships } from '../sections/Partnerships'
import { Team } from '../sections/Team'

export function AboutPage() {
  return (
    <main className="bg-ink-950 pt-16 lg:pt-20">
      <About headingAs="h1" />
      <Team />
    </main>
  )
}

export function OpportunitiesPage() {
  return (
    <main className="bg-ink-950 pt-16 lg:pt-20">
      <Offerings headingAs="h1" />
    </main>
  )
}

export function EventsPage() {
  return (
    <main className="bg-ink-950 pt-16 lg:pt-20">
      <Events headingAs="h1" />
    </main>
  )
}

export function CommunityPage() {
  return (
    <main className="bg-ink-950 pt-16 lg:pt-20">
      <Community headingAs="h1" />
      <Marquee />
    </main>
  )
}

export function PartnershipsPage() {
  return (
    <main className="bg-ink-950 pt-16 lg:pt-20">
      <CompanyMarquee />
      <Partnerships headingAs="h1" />
    </main>
  )
}

export function ContactPage() {
  return (
    <main className="bg-ink-950 pt-16 lg:pt-20">
      <Contact headingAs="h1" />
    </main>
  )
}
