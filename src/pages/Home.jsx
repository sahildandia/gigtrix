import { Hero } from '../components/hero/Hero'
import { Marquee } from '../sections/Marquee'
import { CompanyMarquee } from '../sections/CompanyMarquee'
import { Offerings } from '../sections/Offerings'
import { Events } from '../sections/Events'
import { Community } from '../sections/Community'
import { Partnerships } from '../sections/Partnerships'
import { Team } from '../sections/Team'
import { Contact } from '../sections/Contact'

export function Home() {
  return (
    <main>
      <Hero />
      <Marquee />
      <CompanyMarquee />
      <Offerings />
      <Events />
      <Community />
      <Partnerships />
      <Team />
      <Contact />
    </main>
  )
}
