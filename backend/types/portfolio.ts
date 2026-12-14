export type MaskStyle = 'crimson-contour' | 'obsidian-wireframe' | 'noir-veil';
export type MaskBehavior = 'spotlight' | 'sweep' | 'scratch';
export type AdminRole = 'super_admin' | 'editor' | 'viewer';

export interface ProjectEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  description: string;
  status: number;
  latencyMs: number;
}

export interface ProjectItem {
  id: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  category: 'Full Stack' | 'Backend & API' | 'Security & RBAC';
  year: string;
  imageUrl: string;
  description: string;
  highlights: string[];
  techStack: string[];
  liveUrl: string;
  githubUrl: string;
  metrics: { label: string; value: string }[];
  endpoints: ProjectEndpoint[];
  previewType: 'rbac' | 'commerce' | 'ops' | 'estate';
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface EducationItem {
  id: string;
  title: string;
  period: string;
  details: string;
}

export interface WorkProcessStep {
  id: string;
  title: string;
  subtitle: string;
  icon: 'search' | 'layers' | 'code' | 'shield' | 'terminal' | 'rocket';
}

export interface ContactLink {
  id: string;
  label: string;
  value: string;
  href: string;
  platform: 'email' | 'github' | 'linkedin' | 'postman' | 'website';
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface MaskConfig {
  style: MaskStyle;
  behavior: MaskBehavior;
  brushRadius: number;
  parallaxEnabled: boolean;
}

export interface PortfolioData {
  profile: {
    name: string;
    role: string;
    topTagline: string;
    greeting: string;
    bio: string;
    location: string;
    availabilityText: string;
    portraitUrl: string;
    robotMaskUrl: string;
    rightLead: string;
    rightPoints: string[];
    quoteText: string;
    quoteEmphasis: string;
    signatureText: string;
    quoteCta: string;
    footerHeadline: string;
    footerSubtext: string;
    footerAvailability: string;
  };
  maskConfig: MaskConfig;
  projects: ProjectItem[];
  skillGroups: SkillGroup[];
  education: EducationItem[];
  workProcess: WorkProcessStep[];
  contactLinks: ContactLink[];
  messages: ContactMessage[];
}

export interface PublicPortfolioData extends Omit<PortfolioData, 'messages'> {
  unreadMessageCount: number;
}

export interface AuthTokenPayload {
  sid: string;
  email: string;
  role: AdminRole;
  exp: number;
}
