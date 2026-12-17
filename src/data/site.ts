import type { Layer } from '../lib/skills';

export const site = {
  name: 'Aditya Raj',
  role: 'Software engineer',
  line: "Whether it's frontend, backend, full-stack or AI-powered, I work across the whole development lifecycle, from UI and UX to deployment to what users say afterwards. I care less about technology debates and more about shipping things people love using.",
  /** My photo, in /public. It is on the hero's ID badge and the LinkedIn card. */
  photo: '/me.webp',
  /** What the LinkedIn hover card shows. */
  linkedinCard: { name: 'K Aditya Raj Kumar Dora', headline: 'Software Engineer · Co-founder, Kalaa SkillTech', location: 'Bihar, India' },
  status: 'Open to SDE internships',
  email: 'me.adityaraj8@gmail.com',
  github: 'https://github.com/me-adityaraj8',
  linkedin: 'https://www.linkedin.com/in/aditya-raj-kumar-dora-44145b322',
  x: 'https://x.com/w_adi_',
  spotify: 'https://open.spotify.com/user/20njug9werhklo57s835mcg07',
  /** My Jake's-template resume, as a PDF in /public. Replace the file to update it. */
  resume: '/resume.pdf',
  /** Where the live time on the page comes from. */
  home: { timeZone: 'Asia/Kolkata' },
  /** Live weather in the footer, from Open-Meteo. */
  weather: { place: 'Bhagalpur', lat: 25.24, lon: 86.98 },
  /**
   * Live features. The visit count works as it is. "Here now" and the guestbook need the
   * worker in /worker deployed; set PUBLIC_LIVE_URL to its address and they switch on.
   */
  live: {
    backend: (import.meta.env.PUBLIC_LIVE_URL as string | undefined) ?? '',
    counter: 'https://abacus.jasoncameron.dev',
    counterKey: 'adityaraj-portfolio/visits',
  },
  /**
   * Direct messages from the site. FormSubmit forwards each one to this inbox; the very
   * first message triggers a one-time "activate this form" email that has to be confirmed.
   */
  messages: { endpoint: 'https://formsubmit.co/ajax/me.adityaraj8@gmail.com' },
  /** Public repos to keep off the site even though GitHub sync would list them. */
  hiddenRepos: ['parley'],
  /**
   * The music card in the footer reads "Last played" from Last.fm once both of these are set
   * (it collects plays from Spotify, YouTube Music and Apple Music). Until then it shows a song
   * from the music list on /personal, a new one every 6 hours, labelled "On repeat".
   */
  lastfm: { user: '', apiKey: '' },
  education: [
    {
      school: 'IIIT Bhagalpur',
      logo: '/logos/iiit-bhagalpur.png',
      full: 'Indian Institute of Information Technology, Bhagalpur',
      detail: 'B.Tech, Computer Science and Engineering',
      years: '2024 – present',
      place: 'Bhagalpur, India',
      /** Sources: iiitbh.ac.in (About, Director's message) and its 2022-23 annual report. */
      note: 'An Institute of National Importance, set up in 2017 under the IIIT (PPP) Act. It is run jointly by the Government of India, the Government of Bihar and BELTRON, the state electronics corporation. IIT Guwahati mentors it, and it sits in Sabour, on the banks of the Ganga. I study Computer Science and Engineering here, from operating systems and networks to AI and soft computing.',
      /** From the semester timetables and the resume. `now` marks this semester's courses. */
      courses: [
        // Mark a course `now: true` and it shows under "This semester" on the timeline.
        { name: 'Computer Networks' },
        { name: 'Soft Computing' },
        { name: 'Operating Systems', code: 'CS206' },
        { name: 'Database Management Systems', code: 'CS204' },
        { name: 'Formal Languages and Automata Theory', code: 'CS205' },
        { name: 'Artificial Intelligence', code: 'CS208' },
        { name: 'Microprocessors and Interfacing', code: 'EC208' },
        { name: 'Digital Signal Processing', code: 'EC223' },
        { name: 'Computer Organization and Architecture', code: 'CS207' },
        { name: 'Design and Analysis of Algorithms' },
        { name: 'Data Structures and Algorithms' },
        { name: 'Object-Oriented Programming' },
        { name: 'Web Technology' },
        { name: 'Computer Programming' },
      ] as Array<{ name: string; code?: string; now?: boolean }>,
    },
    {
      school: 'Arihant Public School',
      logo: '',
      full: 'Arihant Public School, Kota',
      detail: 'Class 12, 92%',
      years: '2023',
      place: 'Kota, Rajasthan',
      note: '',
      courses: [] as Array<{ name: string; code?: string; now?: boolean }>,
    },
  ],
  experience: [
    {
      org: 'Kalaa SkillTech',
      role: 'Co-founder',
      years: 'Mar 2025 – present',
      place: 'Bhagalpur, India',
      href: 'https://kalaa-website.vercel.app',
      shot: '/shots/kalaa-skilltech.webp',
      points: [
        'Co-founded a vocational learning startup that gives rural youth technical training and apprenticeships.',
        'Led frontend development and built the trainee registration and onboarding flow.',
        'Set up apprenticeship chains with local businesses for job-ready experience.',
        'Selected under Startup Bihar from more than 10,000 applicants for ₹10 lakh in seed funding.',
      ],
    },
  ],
  /** Pull requests to other people's repositories, newest first within each repo. Stars as of Nov 2026. */
  openSource: [
    {
      repo: 'Nano-Collective/nanocoder',
      about: 'An open coding agent for the terminal, built by a community collective.',
      stars: 2591,
      prs: [
        { n: 2226, state: 'merged', date: '2026-11-18', add: 173, del: 6, title: 'Tool calls that contain a tag named after the tool itself are now parsed correctly' },
        { n: 2162, state: 'merged', date: '2026-11-13', add: 462, del: 9, title: 'Broken XML tool calls now go back to the model as errors, instead of ending the turn or running with no arguments' },
        { n: 1989, state: 'merged', date: '2026-11-07', add: 96, del: 151, title: 'Removed a leftover XML validation marker and made processToolUse return its errors' },
        { n: 1898, state: 'merged', date: '2026-11-06', add: 41, del: 1, title: 'The CLI now suggests the right option when a flag is typed without its dashes' },
      ],
    },
    {
      repo: 'freeCodeCamp/freeCodeCamp',
      about: "freeCodeCamp.org's open-source codebase and curriculum.",
      stars: 459765,
      prs: [
        { n: 71332, state: 'merged', date: '2026-10-23', add: 1, del: 1, title: 'Fixed a broken sentence in a Budget App curriculum hint' },
      ],
    },
    {
      repo: 'Namansingh3264/NexusEditor',
      minor: true,
      about: 'A real-time collaborative rich-text editor on Next.js, Socket.io and Prisma.',
      stars: 0,
      prs: [
        { n: 1, state: 'merged', date: '2026-09-21', add: 6500, del: 5088, title: 'Fixed the bugs that broke the core features, rebuilt the dashboard UI and made it deployable' },
      ],
    },
    {
      repo: 'varun00077/selenograph',
      minor: true,
      about: '',
      stars: 0,
      prs: [
        { n: 1, state: 'open', date: '2026-09-04', add: 3138, del: 1357, title: 'Frontend overhaul: fixed deploy-breaking config, restored workflow state, made it accessible' },
      ],
    },
  ] as Array<{ repo: string; minor?: boolean; about: string; stars: number; prs: Array<{ n: number; state: 'merged' | 'open'; date: string; add: number; del: number; title: string }> }>,
  /**
   * Certificates, newest first. The PDFs and previews live in /public/certificates. `verify` is the issuer's own check page.
   * `seal` is the word on the stamp (it says "Course completed" without one). A `result`, such as a hackathon placing,
   * gives the certificate a wide card of its own above the rest. A `minor` one, such as a certificate of participation,
   * gets a slim row under "Training" instead of a card, with `detail` saying what it was.
   */
  certificates: [
    // The PDF doesn't print a date; this is the day it was issued for download.
    { title: 'TechZephyr 4.0 Web Hackathon', issuer: 'IIT Bhubaneswar', icon: 'cap', issued: '2026-12-18', id: 'TZ4-WEB-C8D9A16B', slug: 'techzephyr-web-hackathon', verify: 'https://www.techzephyr.org/verify/TZ4-WEB-C8D9A16B', seal: 'Finalist', result: 'Finalist, top 10 among 500+ teams from various colleges across India' },
    { title: 'Claude with the Anthropic API', issuer: 'Anthropic', icon: 'siAnthropic', issued: '2026-06-21', id: 'mjh69atmcmhc', slug: 'anthropic-claude-api', verify: 'https://verify.skilljar.com/c/mjh69atmcmhc' },
    { title: 'Agents and Workflows', issuer: 'OpenAI Academy', icon: 'siOpenai', issued: '2026-06-20', id: 'xrx8wd1158', slug: 'openai-agents-and-workflows' },
    { title: 'Applied AI Foundations', issuer: 'OpenAI Academy', icon: 'siOpenai', issued: '2026-06-20', id: 'c7xwlrvzfq', slug: 'openai-applied-ai-foundations' },
    // Held 12-16 May 2026 by the Department of CSE. It has no credential ID or check page.
    { title: 'Machine Learning and Deep Learning in Agriculture and Biomedical Engineering', issuer: 'IIIT Bhagalpur', icon: 'cap', issued: '2026-05-16', slug: 'ml-dl-training-program', minor: true, detail: 'Five-day training program, certificate of participation' },
  ] as Array<{ title: string; issuer: string; icon: string; issued: string; id?: string; slug: string; verify?: string; seal?: string; result?: string; minor?: boolean; detail?: string }>,
  /** Shown in the stack section, grouped by layer; the projects that use each one are worked out from the case studies. */
  stack: [
    { name: 'TypeScript', icon: 'siTypescript', layer: 'Languages' },
    { name: 'JavaScript', icon: 'siJavascript', layer: 'Languages' },
    { name: 'C++', icon: 'siCplusplus', layer: 'Languages' },
    { name: 'React', icon: 'siReact', layer: 'Frontend' },
    { name: 'Next.js', icon: 'siNextdotjs', layer: 'Frontend' },
    { name: 'Node.js', icon: 'siNodedotjs', layer: 'Backend' },
    { name: 'Express', icon: 'siExpress', layer: 'Backend' },
    { name: 'PostgreSQL', icon: 'siPostgresql', layer: 'Data' },
    { name: 'Prisma', icon: 'siPrisma', layer: 'Data' },
    { name: 'MongoDB', icon: 'siMongodb', layer: 'Data' },
    // The first ten also run along the closing strip, so new tools go below this line.
    { name: 'Tailwind', icon: 'siTailwindcss', layer: 'Frontend' },
    { name: 'TanStack Query', icon: 'siReactquery', layer: 'Frontend' },
    { name: 'Framer Motion', icon: 'siFramer', layer: 'Frontend' },
    { name: 'GSAP', icon: 'siGsap', layer: 'Frontend' },
    { name: 'Astro', icon: 'siAstro', layer: 'Frontend' },
    { name: 'Flutter', icon: 'siFlutter', layer: 'Frontend' },
    { name: 'FastAPI', icon: 'siFastapi', layer: 'Backend' },
    { name: 'Zod', icon: 'siZod', layer: 'Backend' },
    { name: 'Gemini API', icon: 'siGooglegemini', layer: 'Backend' },
    { name: 'Cloudflare Workers', icon: 'siCloudflareworkers', layer: 'Backend' },
    { name: 'scikit-learn', icon: 'siScikitlearn', layer: 'Data' },
    { name: 'Python', icon: 'siPython', layer: 'Languages' },
    { name: 'Dart', icon: 'siDart', layer: 'Languages' },
    { name: 'Docker', icon: 'siDocker', layer: 'Tooling' },
    { name: 'Vite', icon: 'siVite', layer: 'Tooling' },
    { name: 'Vitest', icon: 'siVitest', layer: 'Tooling' },
    { name: 'pytest', icon: 'siPytest', layer: 'Tooling' },
    { name: 'Git', icon: 'siGit', layer: 'Tooling' },
    { name: 'Vercel', icon: 'siVercel', layer: 'Tooling' },
  ] as Array<{ name: string; icon: string; layer: Layer }>,
};
