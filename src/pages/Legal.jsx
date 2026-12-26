import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { Container } from '../components/ui/Container'

function LegalShell({ title, updated, children }) {
  return (
    <main className="min-h-screen bg-ink-950 pt-32 pb-24 text-ink-300">
      <Container className="max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-ink-300 transition hover:border-white/25 hover:text-white"
        >
          <ArrowLeft className="size-4" /> Back to home
        </Link>
        <h1 className="mt-8 text-4xl font-semibold tracking-tight text-white sm:text-5xl">{title}</h1>
        <p className="mt-3 font-mono text-xs tracking-widest text-ink-400 uppercase">Last updated: {updated}</p>
        <div className="mt-10 space-y-8 text-[0.98rem] leading-relaxed [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
          {children}
        </div>
      </Container>
    </main>
  )
}

export function Privacy() {
  return (
    <LegalShell title="Privacy Policy" updated="Template — update before launch">
      <section>
        <h2>1. Overview</h2>
        <p>
          {site.name} respects your privacy. This policy explains what information we may collect through this website
          and how we use it.
        </p>
      </section>
      <section>
        <h2>2. Information We Collect</h2>
        <p>When you submit our contact or partnership inquiry form, you may provide:</p>
        <ul>
          <li>Your name and email address</li>
          <li>Your organisation, college or community name (optional)</li>
          <li>The subject and content of your message</li>
        </ul>
      </section>
      <section>
        <h2>3. How We Use Information</h2>
        <ul>
          <li>To respond to community, event and partnership inquiries</li>
          <li>To share relevant opportunities you have asked to hear about</li>
          <li>To improve our community programs and website</li>
        </ul>
      </section>
      <section>
        <h2>4. Contact</h2>
        <p>
          For any privacy-related questions or requests to delete your information, email us at{' '}
          <a href={`mailto:${site.email}`} className="text-electric-300 underline underline-offset-4 hover:text-white">
            {site.email}
          </a>
          .
        </p>
      </section>
    </LegalShell>
  )
}

export function Terms() {
  return (
    <LegalShell title="Terms & Conditions" updated="Template — update before launch">
      <section>
        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using the {site.name} website, you agree to these terms. If you do not agree, please do not
          use the site.
        </p>
      </section>
      <section>
        <h2>2. Community Conduct</h2>
        <p>
          {site.name} is an inclusive space for students, developers, innovators and creators. Members are expected to
          communicate respectfully, collaborate constructively and follow event-specific rules and codes of conduct.
        </p>
      </section>
      <section>
        <h2>3. Events &amp; Opportunities</h2>
        <p>
          Sample or demo listings may be displayed prior to official announcements. Details, dates and availability
          for real events and partner opportunities are subject to change.
        </p>
      </section>
      <section>
        <h2>4. Contact</h2>
        <p>
          Questions about these terms? Reach us at{' '}
          <a href={`mailto:${site.email}`} className="text-electric-300 underline underline-offset-4 hover:text-white">
            {site.email}
          </a>
          .
        </p>
      </section>
    </LegalShell>
  )
}
