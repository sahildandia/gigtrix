import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/ui/Container'
import { Reveal } from '../components/ui/Reveal'

const rowOne = [
  {
    name: 'GeeksforGeeks',
    short: 'GFG',
    accent: '#2F8D46',
    logo: (
      <svg viewBox="0 0 36 24" className="h-5 w-8 shrink-0" aria-hidden="true">
        <path
          d="M16.5 12c0 3.6-2.9 6.5-6.5 6.5S3.5 15.6 3.5 12 6.4 5.5 10 5.5c2 0 3.8.9 5 2.3l-2.3 2.1A3.4 3.4 0 0 0 10 8.6a3.4 3.4 0 1 0 3.2 4.5H10V10.5h6.4c.1.5.1 1 .1 1.5Zm16 0c0 3.6-2.9 6.5-6.5 6.5s-6.5-2.9-6.5-6.5 2.9-6.5 6.5-6.5c2 0 3.8.9 5 2.3l-2.3 2.1a3.4 3.4 0 0 0-2.7-1.3 3.4 3.4 0 1 0 3.2 4.5H26v-2.6h6.4c.1.5.1 1 .1 1.5Z"
          fill="#2F8D46"
        />
      </svg>
    ),
  },
  {
    name: 'Unstop',
    accent: '#1C4980',
    logo: (
      <svg viewBox="0 0 28 28" className="size-6 shrink-0" aria-hidden="true">
        <circle cx="14" cy="14" r="13" fill="#1C4980" />
        <path
          d="M9 9.5v5.8a5 5 0 0 0 10 0V9.5h-2.8v5.6a2.2 2.2 0 0 1-4.4 0V9.5H9Z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
  {
    name: 'Amazon',
    accent: '#FF9900',
    logo: (
      <svg viewBox="0 0 32 24" className="h-5 w-7 shrink-0" aria-hidden="true">
        <text x="16" y="13" textAnchor="middle" fill="#111113" fontSize="14" fontWeight="800" fontFamily="system-ui, sans-serif">
          a
        </text>
        <path
          d="M4 16.5c7 4.2 17 4.2 23.5-.2"
          fill="none"
          stroke="#FF9900"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M25.5 14.8l3.1 1.1-1.3 3" fill="none" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    name: 'Microsoft',
    accent: '#00A4EF',
    logo: (
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="9" height="9" fill="#F25022" />
        <rect x="13" y="2" width="9" height="9" fill="#7FBA00" />
        <rect x="2" y="13" width="9" height="9" fill="#00A4EF" />
        <rect x="13" y="13" width="9" height="9" fill="#FFB900" />
      </svg>
    ),
  },
  {
    name: 'Google',
    accent: '#4285F4',
    logo: (
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
        <path d="M22.5 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-7.9Z" fill="#4285F4" />
        <path d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.2 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2v2.9A11 11 0 0 0 12 23Z" fill="#34A853" />
        <path d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7H2a11 11 0 0 0 0 10l3.7-2.9Z" fill="#FBBC05" />
        <path d="M12 5.3c1.6 0 3.1.6 4.2 1.6l3.2-3.2A10.6 10.6 0 0 0 12 1 11 11 0 0 0 2 7l3.7 2.9C6.6 7.3 9.1 5.3 12 5.3Z" fill="#EA4335" />
      </svg>
    ),
  },
  {
    name: 'GitHub',
    accent: '#18181B',
    logo: (
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="#18181B" aria-hidden="true">
        <path d="M12 1.5a10.5 10.5 0 0 0-3.32 20.46c.53.1.72-.23.72-.5v-1.78c-2.92.63-3.54-1.4-3.54-1.4-.48-1.22-1.17-1.54-1.17-1.54-.95-.65.07-.64.07-.64 1.05.08 1.6 1.08 1.6 1.08.94 1.6 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.33-.27-4.78-1.17-4.78-5.18 0-1.14.41-2.08 1.08-2.81-.1-.27-.47-1.33.1-2.77 0 0 .88-.28 2.89 1.07a10 10 0 0 1 5.26 0c2-1.35 2.88-1.07 2.88-1.07.58 1.44.22 2.5.11 2.77.67.73 1.08 1.67 1.08 2.81 0 4.02-2.45 4.91-4.79 5.17.38.32.71.96.71 1.94v2.87c0 .28.19.6.73.5A10.5 10.5 0 0 0 12 1.5Z" />
      </svg>
    ),
  },
  {
    name: 'Flipkart',
    accent: '#2874F0',
    logo: (
      <svg viewBox="0 0 28 28" className="size-6 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="24" height="24" rx="6" fill="#2874F0" />
        <path
          d="M16.8 8.5c-1.8 0-2.9 1-3.3 2.8l-.2 1.2h-2l-.4 2.4h2l-1 6h2.7l1-6h2.2l.4-2.4h-2.2l.2-1c.2-.8.6-1.1 1.4-1.1h1l.4-1.9h-2.2Z"
          fill="#FFE500"
        />
      </svg>
    ),
  },
  {
    name: 'Meta',
    accent: '#0668E1',
    logo: (
      <svg viewBox="0 0 32 20" className="h-4.5 w-7 shrink-0" fill="none" aria-hidden="true">
        <path
          d="M7.5 16c-3 0-4.5-2.5-4.5-5.6C3 6.8 5.2 4 8.2 4c2.5 0 4.3 2.2 7.8 6.5 3.5 4.3 5.2 5.5 7.5 5.5 3 0 5.5-2.5 5.5-5.8C29 6.5 26.8 4 23.8 4c-2.3 0-4.1 1.8-6.4 4.8"
          stroke="#0668E1"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
]

const rowTwo = [
  {
    name: 'AWS',
    accent: '#FF9900',
    logo: (
      <svg viewBox="0 0 32 24" className="h-5 w-8 shrink-0" aria-hidden="true">
        <text x="16" y="13" textAnchor="middle" fill="#232F3E" fontSize="11.5" fontWeight="800" fontFamily="system-ui, sans-serif">
          aws
        </text>
        <path d="M5 16.5c6.5 3.5 15.5 3.5 22 0" fill="none" stroke="#FF9900" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'NVIDIA',
    accent: '#76B900',
    logo: (
      <svg viewBox="0 0 28 24" className="h-5 w-6 shrink-0" aria-hidden="true">
        <rect x="1" y="2" width="26" height="20" rx="4" fill="#76B900" />
        <path d="M7 15.5c2.2-5 6.8-7 13-5.2-1.4 4.8-5.3 7.6-10.2 6.8l2-3.4c2.4.6 4.4-.2 5.2-2.1-3-.9-5.8.4-7.4 3.9H7Z" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    name: 'Adobe',
    accent: '#FF0000',
    logo: (
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
        <rect width="24" height="24" rx="4" fill="#FF0000" />
        <path d="M14.2 5H19v14l-4.8-14ZM9.8 5H5v14l4.8-14ZM12 10.6l3 8.4h-2.3l-.8-2.4H9.6l2.4-6Z" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    name: 'Atlassian',
    accent: '#0052CC',
    logo: (
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
        <path d="M7.6 11.4c-.3-.4-.9-.4-1.2.1L2.2 20c-.2.4.1.9.6.9h5.8c.3 0 .6-.2.7-.5 1.3-2.6.5-6.6-1.7-9Z" fill="#2684FF" />
        <path d="M11.6 3.5c-1.5 2.4-1.7 5.5-.4 8.5l4.2 8.4c.1.3.4.5.7.5h5.8c.5 0 .8-.5.6-.9L12.8 3.5c-.2-.5-.9-.5-1.2 0Z" fill="#0052CC" />
      </svg>
    ),
  },
  {
    name: 'HackerRank',
    accent: '#00EA64',
    logo: (
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
        <polygon points="12,1.5 21.5,7 21.5,17 12,22.5 2.5,17 2.5,7" fill="#00EA64" />
        <path d="M8.5 7.5h2.2v3.3h2.6V7.5h2.2v9h-2.2v-3.5h-2.6v3.5H8.5v-9Z" fill="#09090B" />
      </svg>
    ),
  },
  {
    name: 'LeetCode',
    accent: '#FFA116',
    logo: (
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
        <path
          d="M15.8 5.2 9.5 11.5a3.5 3.5 0 0 0 0 5l2 2a3.5 3.5 0 0 0 5 0l2.1-2.1"
          fill="none"
          stroke="#FFA116"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path d="M11.5 14h7.5" stroke="#18181B" strokeWidth="2.3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'Infosys',
    accent: '#007CC3',
    logo: (
      <svg viewBox="0 0 28 24" className="h-5 w-7 shrink-0" aria-hidden="true">
        <rect width="28" height="24" rx="5" fill="#007CC3" />
        <text x="14" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="system-ui, sans-serif">
          Infy
        </text>
      </svg>
    ),
  },
  {
    name: 'TCS',
    accent: '#E31837',
    logo: (
      <svg viewBox="0 0 28 24" className="h-5 w-7 shrink-0" aria-hidden="true">
        <rect width="28" height="24" rx="5" fill="#111113" />
        <text x="14" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800" fontFamily="system-ui, sans-serif">
          tcs
        </text>
      </svg>
    ),
  },
]

function LogoTile({ item }) {
  return (
    <li className="shrink-0">
      <div className="group flex h-14 items-center gap-3 rounded-2xl border border-ink-950/[0.08] bg-white px-5 shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-electric-500/30 hover:shadow-card-hover sm:h-16 sm:px-6">
        {item.logo}
        <span className="font-display text-sm font-semibold tracking-tight whitespace-nowrap text-ink-900 sm:text-base">
          {item.name}
        </span>
      </div>
    </li>
  )
}

export function CompanyMarquee() {
  const trackOne = [...rowOne, ...rowOne]
  const trackTwo = [...rowTwo, ...rowTwo]

  return (
    <section
      aria-labelledby="companies-title"
      className="relative overflow-hidden border-b border-ink-950/[0.06] bg-mist-50 py-14 text-ink-950 sm:py-20"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-60 bg-grid-light mask-fade-b opacity-50"
      />

      <Container className="relative">
        <Reveal className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-electric-500/20 bg-electric-500/[0.07] px-3.5 py-1 font-mono text-[0.68rem] font-medium tracking-[0.16em] text-electric-700 uppercase">
            Ecosystem &amp; Partner Network
          </span>
          <h2
            id="companies-title"
            className="mx-auto mt-4 max-w-2xl text-2xl leading-tight font-semibold tracking-[-0.03em] text-ink-950 sm:text-4xl"
          >
            Connecting Students With{' '}
            <span className="text-gradient-dark">Top Companies &amp; Platforms</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-600 sm:text-base">
            From national hackathons and coding challenges to internships and learning ecosystems —
            our community thrives alongside leading tech brands.
          </p>
        </Reveal>
      </Container>

      {/* Dual-direction infinite marquee */}
      <div className="mt-10 space-y-4 sm:mt-12 sm:space-y-5">
        <div className="mask-fade-x flex overflow-hidden py-1">
          <ul className="flex shrink-0 animate-marquee items-center gap-4 pr-4 hover:[animation-play-state:paused] sm:gap-5 sm:pr-5">
            {trackOne.map((item, i) => (
              <LogoTile key={`r1-${item.name}-${i}`} item={item} />
            ))}
          </ul>
        </div>

        <div className="mask-fade-x flex overflow-hidden py-1">
          <ul
            style={{ animation: 'gx-marquee-reverse 44s linear infinite' }}
            className="flex shrink-0 items-center gap-4 pr-4 hover:[animation-play-state:paused] sm:gap-5 sm:pr-5"
          >
            {trackTwo.map((item, i) => (
              <LogoTile key={`r2-${item.name}-${i}`} item={item} />
            ))}
          </ul>
        </div>
      </div>

      <Container className="relative mt-9 text-center sm:mt-11">
        <Link
          to="/partnerships"
          className="group inline-flex items-center gap-2 rounded-full border border-ink-950/10 bg-white px-5 py-2.5 text-sm font-medium text-ink-900 shadow-xs transition hover:border-electric-500/35 hover:text-electric-700"
        >
          Partner with GigTrix
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </Container>
    </section>
  )
}
