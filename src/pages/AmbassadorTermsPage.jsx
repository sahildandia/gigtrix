import { ArrowLeft, Printer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/ui/Container'
import { AmbassadorAgreementContent } from '../components/ambassador/AmbassadorAgreementContent'

export function AmbassadorTermsPage() {
  return (
    <main className="min-h-screen bg-mist-50 pt-28 pb-20 sm:pt-32">
      <Container className="max-w-4xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            to="/ambassador#apply"
            className="inline-flex items-center gap-2 rounded-full border border-ink-950/15 bg-white px-4 py-2 text-sm font-medium text-ink-800 shadow-xs transition hover:border-ink-950/30 hover:text-ink-950"
          >
            <ArrowLeft className="size-4" />
            Back to Ambassador Application
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-ink-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-ink-800"
          >
            <Printer className="size-4" />
            Print / Save PDF
          </button>
        </div>

        <article className="rounded-3xl border border-ink-950/[0.08] bg-white p-6 shadow-card sm:p-10">
          <AmbassadorAgreementContent />
        </article>
      </Container>
    </main>
  )
}
