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
    photo: '/team/member-3.jpg',
    linkedin: 'https://www.linkedin.com/in/sahildandia',
    isPlaceholder: false,
  },
  {
    name: 'Princy Soni',
    role: 'Founder',
    bio: 'Founder of GigTrix — driving community initiatives, events, and collaborative experiences for emerging tech creators.',
    photo: '/team/member-1.jpg',
    linkedin: 'https://www.linkedin.com/in/princy-soni-623826430',
    isPlaceholder: false,
  },
  {
    name: 'Bhumi Bhavsar',
    role: 'Founder',
    bio: 'Founder of GigTrix — building partnerships, programs, and a welcoming ecosystem where students learn and grow together.',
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

/* -------------------------- Campus Ambassador ---------------------------- */
export const ambassador = {
  /** Set to false to switch all CTAs to a paused/hold state. */
  applicationsOpen: true,
  /** Paste a Google Form / Luma / Typeform URL to open directly, or leave '' to use /contact. */
  applyUrl: '',
  cohortLabel: '2027–28 Cohort',
  /** Paste the live Unstop quiz link here so applicants can open it directly from Onboarding Task 1. */
  unstopQuizUrl: 'https://unstop.com/competitions/1902800/register',
  onboardingTasks: {
    quizReferralsTarget: 10,
    communityMembersTarget: 30,
  },
  duration: '6 Months',
  weeklyHours: '2–3 hrs / week',
  monthlyTarget: {
    referrals: 10,
    label: '10 Verified Referrals / Mo',
  },
  stats: [
    { value: '15+', label: 'College Campuses' },
    { value: '500+', label: 'Students Reached' },
    { value: '6 Mo', label: 'Program Duration' },
    { value: '100% Free', label: 'Leadership Program' },
  ],
  pillars: [
    {
      icon: 'badgeCheck',
      tag: 'Official Status',
      title: 'Verified Ambassador Badge',
      text: 'Earn an official GigTrix Campus Ambassador title and shareable recognition for your LinkedIn and portfolio.',
    },
    {
      icon: 'trendingUp',
      tag: 'Skill Growth',
      title: 'Leadership Experience',
      text: 'Build real-world leadership, public speaking, outreach, and event management experience on your campus.',
    },
    {
      icon: 'network',
      tag: 'Networking',
      title: 'Cross-Campus Network',
      text: 'Connect with student leads, developers, mentors, and founders across partner colleges and communities.',
    },
    {
      icon: 'award',
      tag: 'Verified Credential',
      title: 'Certificates & LOR',
      text: 'Unlock verified Certificates of Excellence and performance-based Letters of Recommendation.',
    },
    {
      icon: 'sparkles',
      tag: 'VIP Access',
      title: 'Priority Access',
      text: 'Get early invitations to GigTrix hackathons, mentor sessions, speaker events, and beta initiatives.',
    },
    {
      icon: 'users',
      tag: 'Campus Lead',
      title: 'Build Your Campus Chapter',
      text: 'Lead a student tech circle at your college, host meetups, and help peers discover real opportunities.',
    },
  ],
  rewards: [
    {
      icon: 'trophy',
      title: 'Top Ambassador Spotlight',
      text: 'Monthly recognition for the highest-impact campus leads across GigTrix.',
    },
    {
      icon: 'gift',
      title: 'Exclusive Goodies & Swag',
      text: 'Branded GigTrix T-shirts, stickers, notebooks, and milestone kits for top performers.',
    },
    {
      icon: 'fileBadge',
      title: 'Certificates of Excellence',
      text: 'Verified digital certificates celebrating your leadership and community contributions.',
    },
    {
      icon: 'fileText',
      title: 'Letter of Recommendation',
      text: 'Performance-based LORs to strengthen internship, fellowship, and higher-ed applications.',
    },
    {
      icon: 'star',
      title: 'Social Media Features',
      text: 'Get spotlighted on GigTrix’s official LinkedIn and Instagram channels.',
    },
    {
      icon: 'ticket',
      title: 'Priority Event Invites',
      text: 'Reserved seats and early access for workshops, hackathons, and networking meetups.',
    },
    {
      icon: 'zap',
      title: 'Milestone Rewards',
      text: 'Surprise vouchers and special perks for ambassadors who consistently hit goals.',
    },
    {
      icon: 'rocket',
      title: 'Early Tool Access',
      text: 'Try new GigTrix community programs, resources, and initiatives before public launch.',
    },
  ],
  responsibilities: [
    {
      title: 'Represent GigTrix on Campus',
      text: 'Be the go-to point of contact for GigTrix updates, programs, and student collaborations at your college.',
    },
    {
      title: 'Onboard Fellow Students',
      text: 'Introduce peers to our tech community, WhatsApp hub, and curated learning opportunities.',
    },
    {
      title: 'Promote Events & Hackathons',
      text: 'Share upcoming webinars, workshops, competitions, and student programs within campus groups.',
    },
    {
      title: 'Support New Members',
      text: 'Help first-time learners and builders feel welcome, connected, and ready to collaborate.',
    },
    {
      title: 'Complete Monthly Activities',
      text: 'Participate in simple monthly outreach tasks and coordinate with the core GigTrix team.',
    },
  ],
  criteria: [
    {
      title: 'Verified Student Referrals',
      text: 'Help at least 10 unique students from your campus join and engage with the GigTrix community each month.',
    },
    {
      title: 'Active Community Tasks',
      text: 'Complete the lightweight promotional and event-sharing tasks shared by the core team each month.',
    },
  ],
  steps: [
    { step: '01', title: 'Read Role & Rewards', text: 'Visit the Ambassador page to explore responsibilities, rules, and perks.' },
    { step: '02', title: 'Sign In', text: 'Sign in with your GigTrix account to start your application.' },
    { step: '03', title: 'Fill Application', text: 'Enter your name, college, year, phone, LinkedIn/Instagram, and reason for joining.' },
    { step: '04', title: 'Status: Pending', text: 'Your application status instantly updates to Pending for review.' },
    { step: '05', title: 'Admin Review', text: 'The GigTrix admin team reviews and approves or rejects your application.' },
    { step: '06', title: 'Unique Referral Code', text: 'Approved ambassadors receive a unique referral code and Ambassador ID.' },
    { step: '07', title: 'Dashboard Unlocks', text: 'Access tasks, deadlines, GigBits, referrals, and the live leaderboard.' },
    { step: '08', title: 'Submit Task Proof', text: 'Complete assigned tasks and upload proof as a link or screenshot.' },
    { step: '09', title: 'Admin Verification', text: 'Admin verifies your submitted proof and approves your task.' },
    { step: '10', title: 'Earn Rewards', text: 'GigBits are added and rewards or certificates unlock when targets are met.' },
  ],
  eligibility: [
    {
      icon: 'graduationCap',
      title: 'College Student',
      text: 'Undergraduate, postgraduate, or diploma student from any recognized college or university.',
    },
    {
      icon: 'users',
      title: 'Community Member',
      text: 'Joined the official GigTrix community and excited to grow with fellow builders.',
    },
    {
      icon: 'messageSquare',
      title: 'Communication Skills',
      text: 'Comfortable speaking with peers, clubs, and student groups on campus.',
    },
    {
      icon: 'share2',
      title: 'Social Presence',
      text: 'Active on WhatsApp and LinkedIn to share events and opportunities.',
    },
    {
      icon: 'flame',
      title: 'Leadership Drive',
      text: 'Passionate about technology, innovation, and helping others succeed.',
    },
    {
      icon: 'clock',
      title: 'Time Commitment',
      text: 'Can dedicate around 2–3 hours per week to ambassador activities.',
    },
  ],
  faqs: [
    {
      q: 'Is there any registration or program fee?',
      a: 'No — the GigTrix Campus Ambassador Program is 100% free for all eligible students. We never charge fees to apply or participate.',
    },
    {
      q: 'What is the program duration and activity policy?',
      a: 'Each cohort runs for 6 months. Active ambassadors who meet monthly goals receive full recognition, certificates, and perks; inactive spots may be reassigned to waiting students.',
    },
    {
      q: 'Can first-year or diploma students apply?',
      a: 'Yes! Students from any year (1st–4th year UG, PG, or Diploma) and any branch are welcome to apply as long as they are enthusiastic about tech and community.',
    },
    {
      q: 'Can multiple ambassadors belong to the same college?',
      a: 'Yes, based on campus size and merit, multiple students from the same college can be selected to collaborate together as a campus team.',
    },
    {
      q: 'What happens if I miss a monthly target?',
      a: 'There is no penalty — you simply continue as a regular GigTrix Community Member and are always welcome to apply again for the next cohort.',
    },
    {
      q: 'Will I receive an official certificate and LOR?',
      a: 'Yes! Ambassadors who stay active and complete their monthly milestones earn a verified Certificate of Excellence, and top performers receive a Letter of Recommendation.',
    },
    {
      q: 'How do I apply?',
      a: 'Click “Apply Now” on this page to send your details (college name, year, LinkedIn profile, and why you’d like to lead GigTrix on your campus). Our team will get back to you within 2–4 days.',
    },
  ],
}
