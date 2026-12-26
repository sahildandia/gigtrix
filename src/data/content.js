/**
 * ---------------------------------------------------------------------------
 *  GigTrix — section content
 *  Icons are Lucide icon names imported in the components that render them.
 * ---------------------------------------------------------------------------
 */

/* ------------------------------- About ---------------------------------- */
export const about = {
  mission:
    'To empower students and emerging innovators by connecting them with learning opportunities, industry exposure, and collaborative experiences.',
  vision:
    'To build an ecosystem where every aspiring creator has the opportunity to learn, innovate, and grow.',
  pillars: [
    {
      key: 'connect',
      title: 'Connect',
      text: 'Meet peers, mentors and teams who share your curiosity — across campuses, disciplines and cities.',
    },
    {
      key: 'create',
      title: 'Create',
      text: 'Turn ideas into shipped projects through hackathons, build sprints and hands-on workshops.',
    },
    {
      key: 'collaborate',
      title: 'Collaborate',
      text: 'Work alongside industry partners and communities on real problems with real outcomes.',
    },
  ],
  values: [
    'Hands-on learning over passive watching',
    'Open doors to industry, not gatekeeping',
    'Inclusive for every skill level and background',
    'Community-led, with students at the centre',
  ],
}

/* ---------------------------- What We Offer ----------------------------- */
export const offerings = [
  {
    icon: 'trophy',
    title: 'Hackathons & Competitions',
    text: 'Compete, prototype under pressure and showcase what you can build — solo or with a team.',
    accent: 'from-electric-500 to-plasma-500',
  },
  {
    icon: 'presentation',
    title: 'Webinars & Workshops',
    text: 'Practical, mentor-led sessions on the tools, frameworks and skills the industry actually uses.',
    accent: 'from-plasma-500 to-electric-500',
  },
  {
    icon: 'ticket',
    title: 'Tech Events & Meetups',
    text: 'In-person and virtual gatherings where ideas spark and lasting connections are made.',
    accent: 'from-volt-500 to-electric-500',
  },
  {
    icon: 'briefcase',
    title: 'Internship & Career Opportunities',
    text: 'Curated internships, roles and programs from partners looking for emerging talent.',
    accent: 'from-electric-500 to-volt-500',
  },
  {
    icon: 'network',
    title: 'Community Networking',
    text: 'A network of students, developers and creators who help each other grow.',
    accent: 'from-plasma-500 to-volt-500',
  },
  {
    icon: 'git',
    title: 'Project Collaboration',
    text: 'Find teammates, join open projects and build a portfolio that speaks for itself.',
    accent: 'from-electric-500 to-plasma-500',
  },
  {
    icon: 'handshake',
    title: 'Industry Partnerships',
    text: 'Exposure to companies, startups and institutions through co-hosted programs.',
    accent: 'from-plasma-500 to-electric-500',
  },
  {
    icon: 'book',
    title: 'Learning Resources',
    text: 'Roadmaps, guides and curated material to help you learn faster and smarter.',
    accent: 'from-volt-500 to-plasma-500',
  },
]

/* ------------------------- Events & Opportunities ------------------------ */
export const eventCategories = [
  { id: 'all', label: 'All' },
  { id: 'hackathon', label: 'Hackathons' },
  { id: 'workshop', label: 'Workshops' },
  { id: 'webinar', label: 'Webinars' },
  { id: 'competition', label: 'Competitions' },
  { id: 'internship', label: 'Internships' },
  { id: 'program', label: 'Student Programs' },
]

/**
 * EVENTS & OPPORTUNITIES — add real upcoming events to this array.
 * Each item supports:
 *   id, category ('hackathon'|'workshop'|'webinar'|'competition'|'internship'|'program'),
 *   title, date ('YYYY-MM-DD'), duration, mode, location, description, tags, cta, link.
 */
export const events = []

/* ------------------------------ Community -------------------------------- */
export const community = {
  reasons: [
    {
      icon: 'users',
      title: 'Find your people',
      text: 'Connect with like-minded learners, builders and creators who push you forward.',
    },
    {
      icon: 'git',
      title: 'Build real things',
      text: 'Join teams, collaborate on projects and turn ideas into portfolio-ready work.',
    },
    {
      icon: 'graduation',
      title: 'Learn continuously',
      text: 'Workshops, mentorship and resources designed for every stage of your journey.',
    },
    {
      icon: 'rocket',
      title: 'Unlock opportunities',
      text: 'First access to hackathons, internships and programs from our partners.',
    },
  ],
  benefits: [
    'Early access to events, hackathons and programs',
    'Members-only workshops and learning resources',
    'Team-matching for hackathons and projects',
    'Mentorship and feedback from experienced builders',
    'Curated internship and career opportunities',
    'A platform to showcase your work and lead initiatives',
  ],
}

/* ----------------------------- Partnerships ------------------------------ */
export const partnerAudiences = [
  { icon: 'cpu', title: 'Technology companies', text: 'Reach motivated emerging talent and build developer affinity.' },
  { icon: 'rocket', title: 'Startups', text: 'Find early adopters, testers, interns and future hires.' },
  { icon: 'graduation', title: 'EdTech platforms', text: 'Bring your learning products to an engaged student audience.' },
  { icon: 'code', title: 'Developer communities', text: 'Co-host events and grow together across communities.' },
  { icon: 'building', title: 'Colleges & universities', text: 'Enrich campus life with industry-connected programs.' },
  { icon: 'calendar', title: 'Event organisers', text: 'Expand reach and participation for your hackathons and summits.' },
]

export const partnershipTypes = [
  {
    icon: 'ticket',
    title: 'Event Partnerships',
    text: 'Co-host hackathons, workshops and meetups — from concept and promotion to execution.',
  },
  {
    icon: 'handshake',
    title: 'Community Partnerships',
    text: 'Cross-community collaborations, shared programs and joint initiatives.',
  },
  {
    icon: 'sparkles',
    title: 'Sponsorships',
    text: 'Support events and programs with visibility tailored to your brand and goals.',
  },
  {
    icon: 'megaphone',
    title: 'Promotional Collaborations',
    text: 'Amplify launches, challenges and hiring drives across our channels.',
  },
]

/* --------------------------------- Team ---------------------------------- */
/**
 * TEAM — replace the placeholders below with real members.
 * photo:     path in /public (e.g. '/team/jane.webp') or a full URL. Leave '' to show initials.
 * linkedin:  full profile URL. Leave '' to hide the button.
 * Add or remove objects freely — the grid adapts automatically.
 */
export const team = [
  {
    name: 'Sahil Dandia',
    role: 'Founder',
    bio: 'Founder of GigTrix — leading the vision to connect students, developers, and innovators with real learning and growth opportunities.',
    photo: '/team/member-3.png',
    imgClass: 'scale-[1.06] object-center brightness-[0.93] contrast-[1.06] saturate-[0.96] bg-[#111a36]',
    linkedin: 'https://www.linkedin.com/in/sahildandia',
    isPlaceholder: false,
  },
  {
    name: 'Princy Soni',
    role: 'Co-Founder',
    bio: 'Co-Founder of GigTrix — driving community initiatives, events, and collaborative experiences for emerging tech creators.',
    photo: '/team/member-1.jpg',
    linkedin: 'https://www.linkedin.com/in/princy-soni-623826430',
    isPlaceholder: false,
  },
  {
    name: 'Bhumi Bhavsar',
    role: 'Co-Founder',
    bio: 'Co-Founder of GigTrix — building partnerships, programs, and a welcoming ecosystem where students learn and grow together.',
    photo: '/team/member-2.jpg',
    linkedin: 'https://www.linkedin.com/in/bhumi-bhavsar-005433379',
    isPlaceholder: false,
  },
]

/* ------------------------------ Tech marquee ----------------------------- */
export const focusAreas = [
  'Artificial Intelligence',
  'Web Development',
  'Cloud & DevOps',
  'Cybersecurity',
  'UI/UX Design',
  'Open Source',
  'Data Science',
  'Mobile Apps',
  'Blockchain',
  'Product & Startups',
  'IoT & Hardware',
  'Competitive Programming',
]
