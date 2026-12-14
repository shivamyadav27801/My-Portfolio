import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Code2,
  Github,
  Globe,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Plus,
  Rocket,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
} from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import {
  CrimsonStarMark,
  HelloScriptSvg,
  SignatureScriptSvg,
  WhiteStarMark,
} from './components/EditorialAccents';
import { HeroThreeStage } from './components/HeroThreeStage';
import { ProjectPreviewModal } from './components/ProjectPreviewModal';
import { ThreeLaptopPreview } from './components/ThreeLaptopPreview';
import { loadPortfolioData, savePortfolioData } from './data/defaultPortfolio';
import { fetchPublicPortfolio, submitContactInquiry } from './services/api';
import type {
  ContactLink,
  PortfolioData,
  ProjectItem,
  WorkProcessStep,
} from './types/portfolio';

function ProcessIcon({ name }: { name: WorkProcessStep['icon'] }) {
  const cls = 'w-4 h-4 text-zinc-200';
  switch (name) {
    case 'search':
      return <Search className={cls} />;
    case 'layers':
      return <Layers className={cls} />;
    case 'code':
      return <Code2 className={cls} />;
    case 'shield':
      return <ShieldCheck className={cls} />;
    case 'terminal':
      return <Terminal className={cls} />;
    case 'rocket':
      return <Rocket className={cls} />;
  }
}

function ContactPlatformIcon({ platform }: { platform: ContactLink['platform'] }) {
  const cls = 'w-4 h-4 text-zinc-200 group-hover:text-white transition-colors';
  switch (platform) {
    case 'email':
      return <Mail className={cls} />;
    case 'github':
      return <Github className={cls} />;
    case 'linkedin':
      return <Linkedin className={cls} />;
    case 'postman':
      return <Terminal className={cls} />;
    default:
      return <Globe className={cls} />;
  }
}

function ProjectCard({
  project,
  onSelect,
}: {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="group flex flex-col">
      <button
        type="button"
        onClick={() => onSelect(project)}
        className="text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C81D25] rounded-xl cursor-pointer"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#0b0b0f] border border-white/[0.08] group-hover:border-[#C81D25]/65 transition-colors duration-200">
          {imgFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-5 bg-[#0f0f14] text-center">
              <Code2 className="w-6 h-6 text-[#C81D25] mb-2" />
              <span className="font-display text-base text-white uppercase">{project.title}</span>
              <span className="text-[11px] text-zinc-400 mt-1">{project.category}</span>
            </div>
          ) : (
            <img
              src={project.imageUrl}
              alt={`${project.title} — ${project.subtitle}`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          )}
        </div>

        <div className="mt-3.5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[14px] sm:text-[15px] font-semibold text-white tracking-tight truncate">
              {project.title}
            </h3>
            <p className="text-[11px] sm:text-[11.5px] text-zinc-400 leading-[1.45] mt-1 truncate">
              {project.subtitle}
            </p>
            <p className="text-[11px] text-zinc-500 leading-[1.35] truncate">
              {project.category}
            </p>
          </div>

          <div className="flex items-center gap-1 font-sans text-[22px] sm:text-[24px] font-normal leading-none text-[#D91E28] shrink-0 transition-transform duration-200 group-hover:translate-x-1">
            <span>{project.indexLabel}</span>
            <ArrowRight className="w-4 h-4 stroke-[1.75]" />
          </div>
        </div>
      </button>
    </article>
  );
}

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioData>(() => loadPortfolioData());
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const [contactOpen, setContactOpen] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderSubject, setSenderSubject] = useState('');
  const [senderMessage, setSenderMessage] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactError, setContactError] = useState('');
  const [messageSubmitted, setMessageSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublicPortfolio()
      .then((remote) => {
        if (!active) return;
        setPortfolio((prev) => ({
          ...prev,
          ...remote,
          messages: prev.messages,
        }));
      })
      .catch(() => {
        // Keep local fallback gracefully if backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUpdatePortfolio = (next: PortfolioData) => {
    setPortfolio(next);
    savePortfolioData(next);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const allSkillsFlat = useMemo(
    () => portfolio.skillGroups.flatMap((g) => g.items),
    [portfolio.skillGroups]
  );

  const footerHeadlineLines = useMemo(() => {
    const raw = portfolio.profile.footerHeadline.trim();
    const parts = raw.split(/\s+/);
    if (parts.length >= 3) {
      return [parts.slice(0, 2).join(' '), parts.slice(2).join(' ')];
    }
    if (parts.length === 2) {
      return [parts[0], parts[1]];
    }
    return [raw, ''];
  }, [portfolio.profile.footerHeadline]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !senderMessage.trim() || contactSending) return;
    setContactSending(true);
    setContactError('');
    try {
      await submitContactInquiry({
        name: senderName.trim(),
        email: senderEmail.trim(),
        subject: senderSubject.trim() || 'Portfolio Project Inquiry',
        message: senderMessage.trim(),
      });
      setSenderName('');
      setSenderEmail('');
      setSenderSubject('');
      setSenderMessage('');
      setMessageSubmitted(true);
      window.setTimeout(() => setMessageSubmitted(false), 4500);
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setContactSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070709] text-[#F5F5F7] flex flex-col selection:bg-[#C81D25] selection:text-white">
      <main id="top" className="flex-1 w-full">
        {/* BAND 1 — FULL-SCREEN EXACT FRONT POSTER HERO */}
        <section className="relative w-full lg:h-[100svh] lg:min-h-[680px] lg:max-h-[1040px] border-b border-white/[0.08] overflow-hidden editorial-hero-backdrop flex flex-col">
          {/* Top Editorial Bar — Full Screen Width */}
          <header className="relative z-30 w-full px-4 sm:px-10 lg:px-14 pt-5 sm:pt-8 lg:pt-9 flex flex-wrap items-start justify-between gap-x-4 gap-y-2 shrink-0">
            <div className="leading-[1.3]">
              <div className="text-[11px] sm:text-[14px] font-medium tracking-[0.04em] uppercase text-[#E11E28]">
                {portfolio.profile.role}
              </div>
              <div className="text-[10px] sm:text-[13px] font-normal tracking-[0.06em] uppercase text-white mt-0.5">
                {portfolio.profile.topTagline}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 text-[10px] sm:text-[13px] font-normal tracking-[0.06em] uppercase text-zinc-100 pt-0.5 shrink-0">
              <span>{portfolio.profile.availabilityText}</span>
              <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E11E28] stroke-[1.75] shrink-0" aria-hidden="true" />
            </div>
          </header>

          {/* Main Full-Screen Poster Stage */}
          <div className="relative flex-1 w-full flex flex-col justify-end">
            {/* Full-Bleed Edge-to-Edge Tall Crimson PORTFOLIO Wordmark */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-x-0 top-[2%] sm:top-[3%] lg:top-[3%] px-2.5 sm:px-6 lg:px-9 z-0 flex justify-center"
            >
              <svg
                viewBox="0 0 1200 440"
                preserveAspectRatio="none"
                className="w-full h-[165px] sm:h-[310px] md:h-[380px] lg:h-[62vh] lg:max-h-[560px]"
              >
                <defs>
                  <linearGradient id="portfolioCrimsonGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B80A13" />
                    <stop offset="56%" stopColor="#89070E" />
                    <stop offset="100%" stopColor="#4F0308" />
                  </linearGradient>
                </defs>
                <text
                  x="600"
                  y="398"
                  textAnchor="middle"
                  textLength="1180"
                  lengthAdjust="spacingAndGlyphs"
                  fill="url(#portfolioCrimsonGrad)"
                  style={{
                    fontFamily: 'Oswald, sans-serif',
                    fontWeight: 700,
                    fontSize: '430px',
                    letterSpacing: '-0.02em',
                  }}
                >
                  PORTFOLIO
                </text>
              </svg>
            </div>

            {/* Center Dominant Waist-Up Arms-Crossed Portrait — Flush to Bottom Edge */}
            <div className="relative lg:absolute lg:inset-x-0 lg:bottom-0 z-10 flex items-end justify-center pt-6 sm:pt-14 lg:pt-0 h-[360px] sm:h-[520px] md:h-[560px] lg:h-[94%] pointer-events-auto">
              <HeroThreeStage
                portraitUrl={portfolio.profile.portraitUrl}
                robotMaskUrl={portfolio.profile.robotMaskUrl}
                maskConfig={portfolio.maskConfig}
              />
            </div>

            {/* Left & Right Editorial Overlays Positioned Over Lower PORTFOLIO & Flanking Portrait */}
            <div className="relative z-20 w-full px-4 sm:px-10 lg:px-14 pb-9 sm:pb-12 lg:pb-14 pt-4 sm:pt-6 lg:pt-0 flex flex-col md:flex-row md:items-end justify-between gap-7 md:gap-8 pointer-events-none">
              {/* Left Identity Block */}
              <div className="pointer-events-auto max-w-[460px] lg:mb-3 min-w-0">
                <HelloScriptSvg text={portfolio.profile.greeting} />

                <h1 className="font-display uppercase font-bold tracking-[-0.015em] leading-[0.94] text-white mt-1">
                  <span className="block text-[clamp(2.15rem,9.5vw,2.75rem)] sm:text-[56px] lg:text-[64px] xl:text-[74px] whitespace-nowrap">
                    {portfolio.profile.name}
                  </span>
                  <span className="block text-[clamp(1.65rem,7.6vw,2.25rem)] sm:text-[46px] lg:text-[52px] xl:text-[62px] whitespace-nowrap mt-0.5">
                    {portfolio.profile.role}
                  </span>
                </h1>

                <p className="text-[13px] sm:text-[14.5px] lg:text-[15px] text-zinc-200/95 leading-[1.55] max-w-[300px] mt-3.5 sm:mt-4">
                  {portfolio.profile.bio}
                </p>

                <div className="flex items-center gap-2 text-[11.5px] sm:text-[12.5px] font-normal tracking-[0.05em] uppercase text-zinc-200 mt-4 sm:mt-5">
                  <MapPin className="w-4 h-4 text-[#E11E28] stroke-[1.75] shrink-0" />
                  <span>{portfolio.profile.location}</span>
                </div>
              </div>

              {/* Right Capabilities Block */}
              <div className="pointer-events-auto space-y-5 sm:space-y-6 lg:mb-14 lg:pr-4 xl:pr-8 shrink-0">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-[#D91E28] flex items-center justify-center shrink-0 bg-[#070304]/60">
                    <WhiteStarMark className="w-4 h-4" />
                  </div>
                  <p className="text-[14px] sm:text-[16px] text-zinc-100 leading-[1.35] font-normal max-w-[190px] sm:max-w-[185px]">
                    {portfolio.profile.rightLead}
                  </p>
                </div>

                <ul className="space-y-3.5 sm:space-y-4 pl-2 sm:pl-2.5">
                  {portfolio.profile.rightPoints.map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-3 sm:gap-3.5 text-[13.5px] sm:text-[15.5px] text-zinc-100 leading-snug font-normal"
                    >
                      <Plus className="w-4 h-4 text-[#E11E28] stroke-[1.75] shrink-0" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* BAND 2 — SELECTED PROJECTS (EXACT 4-CARD POSTER ROW) */}
        <section id="projects" className="border-b border-white/[0.09]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-9 lg:px-12 py-9 sm:py-12">
            <h2 className="text-[14.5px] sm:text-[16px] font-semibold tracking-[0.04em] uppercase text-white mb-5 sm:mb-6">
              SELECTED PROJECTS
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {portfolio.projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onSelect={(p) => setSelectedProject(p)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* BAND 3 — THREE-COLUMN EDITORIAL GRID (EDUCATION & SKILLS | WORK PROCESS | CRIMSON QUOTE) */}
        <section id="skills" className="border-b border-white/[0.09]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-9 lg:px-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12">
              {/* Column 1 — Education & Skills */}
              <div className="md:col-span-2 lg:col-span-5 py-9 sm:py-12 lg:pr-10 lg:border-r border-white/[0.09] space-y-7 sm:space-y-8">
                <div>
                  <h2 className="text-[14.5px] sm:text-[16px] font-semibold tracking-[0.04em] uppercase text-white">
                    EDUCATION &amp; SKILLS
                  </h2>
                  <div className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[#D91E28] mt-1.5">
                    EDUCATION
                  </div>

                  <div className="mt-4 space-y-4">
                    {portfolio.education.map((edu) => (
                      <div key={edu.id} className="space-y-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                          <h3 className="text-[13.5px] sm:text-[14px] font-medium text-white">
                            {edu.title}
                          </h3>
                          <span className="text-[12px] font-medium text-[#D91E28] shrink-0 tabular-nums">
                            {edu.period}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-zinc-400 leading-[1.55]">
                          {edu.details}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[#D91E28] mb-3.5">
                    SKILLS
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {allSkillsFlat.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-2.5 sm:px-3 py-1.5 rounded-md border border-white/25 bg-[#0a0a0d] text-[10px] sm:text-[11px] font-medium tracking-[0.04em] uppercase text-zinc-200 max-w-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Column 2 — Work Process Timeline */}
              <div
                id="process"
                className="md:col-span-1 lg:col-span-4 py-9 sm:py-12 md:pr-8 lg:px-10 border-t lg:border-t-0 md:border-r border-white/[0.09]"
              >
                <h2 className="text-[14.5px] sm:text-[16px] font-semibold tracking-[0.04em] uppercase text-white mb-6">
                  WORK PROCESS
                </h2>

                <ol className="relative space-y-5">
                  <div
                    aria-hidden="true"
                    className="absolute left-[19px] top-5 bottom-5 w-px bg-[#C81D25]/45"
                  />
                  {portfolio.workProcess.map((step) => (
                    <li key={step.id} className="relative flex items-center gap-4">
                      <div className="relative z-10 w-10 h-10 rounded-full bg-[#070709] border border-[#C81D25]/80 flex items-center justify-center shrink-0">
                        <ProcessIcon name={step.icon} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-[13.5px] font-medium text-[#D91E28] leading-tight">
                          {step.title}
                        </h3>
                        <p className="text-[11.5px] text-zinc-400 mt-0.5 leading-snug">
                          {step.subtitle}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Column 3 — Deep Crimson Marble Quote & Signature Panel */}
              <div className="md:col-span-1 lg:col-span-3 crimson-editorial-surface border-t lg:border-t-0 border-white/[0.08] px-6 py-9 sm:px-9 sm:py-12 flex flex-col justify-between min-h-[340px] sm:min-h-[390px] lg:min-h-[420px]">
                <div className="space-y-4">
                  <div
                    aria-hidden="true"
                    className="font-display text-[68px] leading-[0.75] text-[#D91E28] select-none"
                  >
                    &ldquo;
                  </div>
                  <blockquote className="text-[16px] sm:text-[17px] text-zinc-100 leading-[1.55] font-normal max-w-[230px]">
                    {portfolio.profile.quoteText}{' '}
                    <em className="italic text-[#E11E28] font-serif">
                      {portfolio.profile.quoteEmphasis}
                    </em>
                  </blockquote>
                  <div className="pt-3">
                    <SignatureScriptSvg text={portfolio.profile.signatureText} />
                  </div>
                </div>

                <div className="pt-10 space-y-3">
                  <p className="text-[13px] sm:text-[14px] font-medium tracking-[0.04em] uppercase text-zinc-100 leading-[1.45] max-w-[210px]">
                    {portfolio.profile.quoteCta}
                  </p>
                  <CrimsonStarMark className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BAND 4 — FOOTER (LET'S WORK TOGETHER | CONTACT LINKS | 3D LAPTOP + QUIET ADMIN BUTTON) */}
        <footer id="contact" className="bg-[#070709]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-9 lg:px-12 pt-10 sm:pt-11 pb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-9 lg:gap-8 items-center">
              {/* Left — Let's Work Together + Available for Freelance */}
              <div className="md:col-span-1 lg:col-span-4 space-y-4">
                <h2 className="font-display uppercase text-[32px] sm:text-[38px] font-bold tracking-[0.01em] text-white leading-[1.06]">
                  <span className="block">{footerHeadlineLines[0]}</span>
                  {footerHeadlineLines[1] && (
                    <span className="inline-flex items-center gap-3">
                      <span>{footerHeadlineLines[1]}</span>
                      <CrimsonStarMark className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
                    </span>
                  )}
                </h2>

                <p className="text-[12.5px] sm:text-[13px] text-zinc-300/90 leading-[1.6] max-w-[290px]">
                  {portfolio.profile.footerSubtext}
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setContactOpen((v) => !v)}
                    className="inline-flex items-center gap-3 text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#D91E28] hover:text-white transition-colors cursor-pointer group"
                  >
                    <span className="w-9 h-9 rounded-full border border-[#C81D25] flex items-center justify-center group-hover:bg-[#C81D25] transition-colors shrink-0">
                      <ArrowRight className="w-4 h-4 text-[#D91E28] group-hover:text-white transition-colors" />
                    </span>
                    <span>
                      {contactOpen ? 'CLOSE INQUIRY FORM' : portfolio.profile.footerAvailability}
                    </span>
                  </button>
                </div>

                {contactOpen && (
                  <form
                    onSubmit={handleContactSubmit}
                    className="mt-4 p-4 bg-[#0c0c10] border border-white/10 rounded-lg space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Your Name"
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        className="px-3 py-2 text-xs bg-[#070709] border border-white/10 rounded text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#C81D25]"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Your Email"
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        className="px-3 py-2 text-xs bg-[#070709] border border-white/10 rounded text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#C81D25]"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Subject (e.g. Full-Stack Project)"
                      value={senderSubject}
                      onChange={(e) => setSenderSubject(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#070709] border border-white/10 rounded text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#C81D25]"
                    />
                    <textarea
                      rows={3}
                      required
                      placeholder="Tell me about your project or role..."
                      value={senderMessage}
                      onChange={(e) => setSenderMessage(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#070709] border border-white/10 rounded text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#C81D25]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {contactError ? (
                        <span className="text-xs text-[#E11D48]">{contactError}</span>
                      ) : messageSubmitted ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-zinc-200">
                          <Check className="w-3.5 h-3.5 text-[#C81D25]" />
                          Sent to Shivam&apos;s inbox
                        </span>
                      ) : (
                        <span className="text-[11px] text-zinc-500">Direct backend inquiry</span>
                      )}
                      <button
                        type="submit"
                        disabled={contactSending}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#C81D25] hover:bg-[#a9161d] disabled:opacity-60 text-white rounded transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {contactSending ? 'Sending...' : 'Send'}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Center — 4 Circular Crimson-Outlined Contact Rows */}
              <div className="md:col-span-1 lg:col-span-4 space-y-3.5 sm:space-y-4 min-w-0">
                {portfolio.contactLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                    rel={link.href.startsWith('mailto:') ? undefined : 'noreferrer'}
                    className="group flex items-center gap-3.5 sm:gap-4 text-[12.5px] sm:text-[13px] text-zinc-200 hover:text-white transition-colors min-w-0"
                  >
                    <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#C81D25]/80 group-hover:border-[#C81D25] group-hover:bg-[#C81D25] flex items-center justify-center shrink-0 transition-colors">
                      <ContactPlatformIcon platform={link.platform} />
                    </span>
                    <span className="break-all sm:truncate">{link.value}</span>
                  </a>
                ))}
              </div>

              {/* Right — Interactive 3D Laptop Showing Shivam's Monochrome Poster */}
              <div className="md:col-span-2 lg:col-span-4 max-w-[420px] md:max-w-[460px] lg:max-w-none w-full mx-auto">
                <ThreeLaptopPreview
                  name={portfolio.profile.name}
                  role={portfolio.profile.role}
                  portraitUrl={portfolio.profile.portraitUrl}
                />
              </div>
            </div>

            {/* Quiet Bottom Bar with Footer-Only Admin Panel Access */}
            <div className="mt-10 pt-5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-4 text-[11.5px] text-zinc-500">
              <span>
                © {new Date().getFullYear()} {portfolio.profile.name}
              </span>
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-[#E11E28] transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Admin Panel</span>
              </button>
            </div>
          </div>
        </footer>
      </main>

      <ProjectPreviewModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      <AdminPanel
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        data={portfolio}
        onChangeData={handleUpdatePortfolio}
      />
    </div>
  );
}
