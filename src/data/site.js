/**
 * ---------------------------------------------------------------------------
 *  GigTrix — global site configuration
 *  Everything a non-developer may want to edit lives here and in content.js.
 * ---------------------------------------------------------------------------
 */

export const site = {
  name: 'GigTrix',
  tagline: 'Connect. Create. Collaborate.',
  description:
    'A vibrant community where students, developers, innovators and creators connect to learn, collaborate, build projects, participate in hackathons, explore opportunities and grow together.',

  email: 'officialgigtrix@gmail.com',
  partnershipsEmail: 'officialgigtrix@gmail.com',

  /**
   * Where the "Join Community" buttons lead.
   * - Leave empty ('') to open the on-site contact form pre-set to "Join the community".
   * - Or paste an invite link (Discord / WhatsApp / Google Form / Luma, etc.).
   */
  joinCommunityUrl: 'https://chat.whatsapp.com/FmSP2AKi1gQ1Too0IzEwxd',

  socials: [
    { name: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/company/gigtrix26/' },
    { name: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/officialgigtrix?evlk=MW5vaW9pbng3OGtvbQ==' },
    { name: 'WhatsApp', icon: 'whatsapp', href: 'https://chat.whatsapp.com/FmSP2AKi1gQ1Too0IzEwxd' },
  ],
}

/**
 * Hero statistics.
 * These are SAMPLE values only — replace them with your real numbers.
 * While `isSample` is true, a small "sample figures" note is shown under the stats.
 */
export const stats = {
  isSample: false,
  items: [
    { value: 500, suffix: '+', label: 'Community members' },
    { value: 25, suffix: '+', label: 'Events hosted' },
    { value: 10, suffix: '+', label: 'Partner organisations' },
    { value: 15, suffix: '+', label: 'Campuses reached' },
  ],
}

export const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Opportunities', href: '/opportunities' },
  { label: 'Events', href: '/events' },
  { label: 'Community', href: '/community' },
  { label: 'Ambassador', href: '/ambassador' },
  { label: 'Partnerships', href: '/partnerships' },
  { label: 'Contact', href: '/contact' },
]
