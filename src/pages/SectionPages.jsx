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
      <About />
      <Team />
    </main>
  )
}

export function OpportunitiesPage() {
  return (
    <main className="bg-ink-950 pt-16 lg:pt-20">
      <Offerings />
    </main>
  )
}

export function EventsPage() {
  return (
    <main className="bg-ink-950 pt-16 lg:pt-20">
      <Events />
    </main>
  )
}

export function CommunityPage() {
  return (
    <main className="bg-ink-950 pt-16 lg:pt-20">
      <Community />
      <Marquee />
    </main>
  )
}

export function PartnershipsPage() {
  return (
    <main className="bg-ink-950 pt-16 lg:pt-20">
      <CompanyMarquee />
      <Partnerships />
    </main>
  )
}

export function ContactPage() {
  return (
    <main className="bg-ink-950 pt-16 lg:pt-20">
      <Contact />
    </main>
  )
}
