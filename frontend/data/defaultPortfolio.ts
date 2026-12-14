import type { PortfolioData } from '../types/portfolio';

export const PORTFOLIO_STORAGE_KEY = 'shivam_yadav_portfolio_v9';

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  profile: {
    greeting: "Hello, I'm",
    name: 'SHIVAM YADAV',
    role: 'FULL-STACK DEVELOPER',
    topTagline: 'WEB ARCHITECT',
    availabilityText: 'AVAILABLE FOR PROJECTS',
    bio: 'I build fast, responsive web apps with React, Next.js and Node.js. I design APIs and databases that support real business needs.',
    location: 'BASED IN INDIA',
    portraitUrl: '/images/shivam-hero-bw.png',
    robotMaskUrl: '/images/shivam-robot-mask.jpg',
    rightLead: 'Turning ideas into powerful digital products.',
    rightPoints: [
      'Responsive Interfaces',
      'REST APIs & Databases',
      'Role-Based Access',
    ],
    quoteText: 'Great software is not just how it looks, but how reliably it',
    quoteEmphasis: 'scales.',
    signatureText: 'Shivam',
    quoteCta: "LET'S BUILD SOMETHING GREAT TOGETHER.",
    footerHeadline: "LET'S WORK TOGETHER",
    footerSubtext:
      "I'm currently open for new opportunities and collaborations. Let's build something scalable that brings results.",
    footerAvailability: 'AVAILABLE FOR FREELANCE',
  },
  maskConfig: {
    style: 'crimson-contour',
    behavior: 'spotlight',
    brushRadius: 96,
    parallaxEnabled: true,
  },
  projects: [
    {
      id: 'proj-authguard',
      indexLabel: '01',
      title: 'AuthGuard RBAC',
      subtitle: 'Enterprise Identity & Access Control Suite',
      category: 'Security & RBAC',
      year: '2026',
      imageUrl: '/images/project-authguard.jpg',
      description:
        'A production-grade authentication and Role-Based Access Control platform engineered with Next.js, Node.js, Express, and PostgreSQL. Features granular permission matrices, rotating refresh sessions, and structured audit trails.',
      highlights: [
        'Fine-grained RBAC middleware with dynamic route & resource guards',
        'Stateless JWT + rotating HTTP-only refresh token architecture',
        'PostgreSQL normalized schema with indexed security audit logs',
        'Automated Postman verification suite across all privileged flows',
      ],
      techStack: ['Next.js', 'Node.js', 'Express.js', 'PostgreSQL', 'Tailwind CSS', 'RBAC'],
      liveUrl: 'https://authguard-demo.shivamyadav.dev',
      githubUrl: 'https://github.com/shivamyadav/authguard-rbac',
      metrics: [
        { label: 'Auth Latency', value: '18 ms' },
        { label: 'Policy Rules', value: '42 rules' },
        { label: 'Test Coverage', value: '96%' },
      ],
      endpoints: [
        { method: 'POST', path: '/api/v1/auth/login', description: 'Authenticate credentials & issue signed token pair', status: 200, latencyMs: 24 },
        { method: 'GET', path: '/api/v1/roles/matrix', description: 'Fetch role-to-resource permission matrix', status: 200, latencyMs: 14 },
        { method: 'PATCH', path: '/api/v1/roles/:id/permissions', description: 'Update role privileges (Super Admin only)', status: 200, latencyMs: 31 },
        { method: 'DELETE', path: '/api/v1/sessions/:tokenId', description: 'Revoke active device session immediately', status: 204, latencyMs: 12 },
      ],
      previewType: 'rbac',
    },
    {
      id: 'proj-pulsecommerce',
      indexLabel: '02',
      title: 'PulseCommerce',
      subtitle: 'Headless Storefront & Order Engine',
      category: 'Full Stack',
      year: '2026',
      imageUrl: '/images/project-pulsecommerce.jpg',
      description:
        'High-conversion e-commerce platform uniting a crisp React.js and Tailwind CSS storefront with an Express.js and MongoDB backend supporting atomic inventory locks, live cart sync, and order analytics.',
      highlights: [
        'Atomic inventory reservations and indexed catalog filtering in MongoDB',
        'RESTful checkout pipeline with predictable order state transitions',
        'Role-gated merchant console for live pricing and stock updates',
        'Mobile-first responsive layout engineered for sub-second interaction',
      ],
      techStack: ['React.js', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'REST API'],
      liveUrl: 'https://pulsecommerce.shivamyadav.dev',
      githubUrl: 'https://github.com/shivamyadav/pulsecommerce',
      metrics: [
        { label: 'API Throughput', value: '1.4k req/s' },
        { label: 'REST Endpoints', value: '38 routes' },
        { label: 'Checkout Speed', value: '0.8 s' },
      ],
      endpoints: [
        { method: 'GET', path: '/api/v1/products?category=watches', description: 'Indexed catalog search with cursor pagination', status: 200, latencyMs: 19 },
        { method: 'POST', path: '/api/v1/cart/checkout', description: 'Validate stock & create transactional order', status: 201, latencyMs: 42 },
        { method: 'GET', path: '/api/v1/analytics/revenue', description: 'MongoDB aggregation pipeline for daily sales', status: 200, latencyMs: 28 },
      ],
      previewType: 'commerce',
    },
    {
      id: 'proj-nexusops',
      indexLabel: '03',
      title: 'NexusOps Gateway',
      subtitle: 'Multi-Database REST & Query Console',
      category: 'Backend & API',
      year: '2025',
      imageUrl: '/images/project-nexusops.jpg',
      description:
        'Backend engineering portal bridging MySQL transactional workloads and PostgreSQL analytics with structured error tracing, slow-query inspection, and Postman regression checks.',
      highlights: [
        'Real-time SQL query analyzer for PostgreSQL and MySQL connection pools',
        'Automated endpoint health runner with latency percentile tracking',
        'Role-scoped engineering alerts for production QA and debugging',
        'Consistent schema validation with clean REST error contracts',
      ],
      techStack: ['Next.js', 'Express.js', 'MySQL', 'PostgreSQL', 'Postman', 'Testing'],
      liveUrl: 'https://nexusops.shivamyadav.dev',
      githubUrl: 'https://github.com/shivamyadav/nexusops-console',
      metrics: [
        { label: 'Query Drop', value: '-64% p95' },
        { label: 'DB Engines', value: 'PG + MySQL' },
        { label: 'Uptime SLA', value: '99.98%' },
      ],
      endpoints: [
        { method: 'GET', path: '/api/v1/db/slow-queries', description: 'List top slow SQL statements with EXPLAIN plan', status: 200, latencyMs: 21 },
        { method: 'POST', path: '/api/v1/probes/run', description: 'Trigger synthetic REST API verification suite', status: 200, latencyMs: 65 },
        { method: 'GET', path: '/api/v1/metrics/summary', description: 'Aggregate TPS, error rate, and pool saturation', status: 200, latencyMs: 15 },
      ],
      previewType: 'ops',
    },
    {
      id: 'proj-estateflow',
      indexLabel: '04',
      title: 'EstateFlow Hub',
      subtitle: 'Residential Society & Property Portal',
      category: 'Full Stack',
      year: '2025',
      imageUrl: '/images/project-estateflow.jpg',
      description:
        'Full-stack residential property platform built with React.js, Node.js, Express, and MongoDB — unifying resident service workflows, maintenance billing, visitor verification, and committee notices.',
      highlights: [
        'Multi-role portal tailored for Residents, Security, and Society Admins',
        'Fluid responsive desktop and mobile experience with Tailwind CSS',
        'REST API integration for maintenance notices and ticket lifecycles',
        'End-to-end debugging and schema validation across every route',
      ],
      techStack: ['React.js', 'HTML5', 'CSS3', 'JavaScript', 'Node.js', 'MongoDB'],
      liveUrl: 'https://estateflow.shivamyadav.dev',
      githubUrl: 'https://github.com/shivamyadav/estateflow-hub',
      metrics: [
        { label: 'Units Managed', value: '480+' },
        { label: 'Access Tiers', value: '4 roles' },
        { label: 'Mobile Score', value: '99 / 100' },
      ],
      endpoints: [
        { method: 'GET', path: '/api/v1/units/overview', description: 'Fetch tower occupancy & unit lease states', status: 200, latencyMs: 16 },
        { method: 'POST', path: '/api/v1/tickets/maintenance', description: 'Submit resident issue with priority routing', status: 201, latencyMs: 29 },
        { method: 'PATCH', path: '/api/v1/notices/:id/publish', description: 'Publish verified society broadcast notice', status: 200, latencyMs: 18 },
      ],
      previewType: 'estate',
    },
  ],
  skillGroups: [
    {
      id: 'sg-frontend',
      category: 'Frontend',
      items: ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Next.js', 'Tailwind CSS'],
    },
    {
      id: 'sg-backend',
      category: 'Backend',
      items: ['Node.js', 'Express.js', 'REST API Development & Integration'],
    },
    {
      id: 'sg-databases',
      category: 'Databases',
      items: ['MongoDB', 'MySQL', 'PostgreSQL'],
    },
    {
      id: 'sg-tools',
      category: 'Tools',
      items: ['Git', 'GitHub', 'Postman'],
    },
    {
      id: 'sg-dev',
      category: 'Development Skills',
      items: [
        'Responsive Web Design',
        'Authentication',
        'Role-Based Access Control (RBAC)',
        'Testing & Debugging',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      title: 'Full-Stack Web Development Specialization',
      period: '2024 – 2026',
      details: 'React.js · Next.js · Node.js · Express.js · MongoDB · PostgreSQL · MySQL · RBAC Architecture',
    },
    {
      id: 'edu-2',
      title: 'Bachelor of Computer Applications / CS Foundations',
      period: '2021 – 2024',
      details: 'Data Structures · Relational Database Systems · Web Engineering · Testing & Debugging',
    },
  ],
  workProcess: [
    { id: 'wp-1', title: 'Discover', subtitle: 'Requirements & System Scope', icon: 'search' },
    { id: 'wp-2', title: 'Architect', subtitle: 'Database Schema & REST Blueprint', icon: 'layers' },
    { id: 'wp-3', title: 'Develop', subtitle: 'React, Next.js & Node.js Build', icon: 'code' },
    { id: 'wp-4', title: 'Secure', subtitle: 'Authentication & RBAC Guards', icon: 'shield' },
    { id: 'wp-5', title: 'Test & Debug', subtitle: 'Postman Verification & QA', icon: 'terminal' },
    { id: 'wp-6', title: 'Deliver', subtitle: 'Production Release & Handover', icon: 'rocket' },
  ],
  contactLinks: [
    { id: 'cl-email', platform: 'email', label: 'Email', value: 'shivamyadav27801@gmail.com', href: 'mailto:shivamyadav27801@gmail.com' },
    { id: 'cl-github', platform: 'github', label: 'GitHub', value: 'github.com/shivamyadav-dev', href: 'https://github.com/shivamyadav-dev' },
    { id: 'cl-linkedin', platform: 'linkedin', label: 'LinkedIn', value: 'linkedin.com/in/shivam-yadav-fullstack', href: 'https://linkedin.com/in/shivam-yadav-fullstack' },
    { id: 'cl-postman', platform: 'postman', label: 'Postman APIs', value: 'postman.com/shivamyadav-apis', href: 'https://www.postman.com/' },
  ],
  messages: [
    {
      id: 'msg-1',
      name: 'Rohan Mehta',
      email: 'rohan.mehta@finscale.in',
      subject: 'Full-Stack Next.js + PostgreSQL Project',
      message:
        'Hi Shivam, we were impressed by your interactive 3D portfolio and AuthGuard RBAC architecture. We are hiring a Full-Stack Developer for our B2B SaaS platform — let us connect this week.',
      createdAt: '2026-12-10T14:20:00.000Z',
      read: false,
    },
    {
      id: 'msg-2',
      name: 'Ananya Verma',
      email: 'ananya@orbitlabs.io',
      subject: 'REST API & MongoDB Integration Inquiry',
      message:
        'We need help refactoring our Express.js backend and adding role-based access control for our client portal. Are you available for a 6-week engagement?',
      createdAt: '2026-12-09T09:45:00.000Z',
      read: true,
    },
  ],
};

export function loadPortfolioData(): PortfolioData {
  try {
    const raw = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) return DEFAULT_PORTFOLIO_DATA;
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      profile: { ...DEFAULT_PORTFOLIO_DATA.profile, ...(parsed.profile ?? {}) },
      maskConfig: { ...DEFAULT_PORTFOLIO_DATA.maskConfig, ...(parsed.maskConfig ?? {}) },
      projects: Array.isArray(parsed.projects) && parsed.projects.length > 0 ? parsed.projects : DEFAULT_PORTFOLIO_DATA.projects,
      skillGroups: Array.isArray(parsed.skillGroups) && parsed.skillGroups.length > 0 ? parsed.skillGroups : DEFAULT_PORTFOLIO_DATA.skillGroups,
      education: Array.isArray(parsed.education) && parsed.education.length > 0 ? parsed.education : DEFAULT_PORTFOLIO_DATA.education,
      workProcess: Array.isArray(parsed.workProcess) && parsed.workProcess.length > 0 ? parsed.workProcess : DEFAULT_PORTFOLIO_DATA.workProcess,
      contactLinks: Array.isArray(parsed.contactLinks) && parsed.contactLinks.length > 0 ? parsed.contactLinks : DEFAULT_PORTFOLIO_DATA.contactLinks,
      messages: Array.isArray(parsed.messages) ? parsed.messages : DEFAULT_PORTFOLIO_DATA.messages,
    };
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}

export function savePortfolioData(data: PortfolioData): void {
  try {
    window.localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors safely
  }
}
