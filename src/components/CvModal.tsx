import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Briefcase,
  Code2,
  ExternalLink,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Printer,
  Sparkles,
  X,
} from 'lucide-react';
import { CV_DATA, DOORS, PROFILE } from '../data/portfolioData';

export interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatBytesToMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function CvModal({ isOpen, onClose }: CvModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const flagshipProjects = DOORS.flatMap((door) => door.projects).filter(
    (project) => project.id !== 'offline-speech-os-architecture'
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-modal-title"
          className="fixed inset-0 z-[85] flex items-center justify-center p-0 sm:p-5 md:p-8 print:static print:p-0 print:block"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="no-print absolute inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* CV Sheet Container */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="print-cv-sheet relative z-10 w-full max-w-[920px] max-h-[100svh] sm:max-h-[90vh] flex flex-col sm:rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_32px_90px_rgba(0,0,0,0.5)] overflow-hidden print:max-h-none print:overflow-visible"
          >
            {/* Sticky Top Action Bar */}
            <div className="no-print shrink-0 px-5 sm:px-7 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.10em] text-[var(--text-secondary)]">
                <span className="w-1.5 h-1.5 rounded-full status-dot-live" />
                <span className="truncate">VERIFIED CV · LINKEDIN &amp; GITHUB SYNCED</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[12.5px] font-semibold shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close CV modal"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable CV Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-8 md:px-10 py-7 sm:py-9 space-y-8 print:overflow-visible print:px-0 print:py-0">
              {/* Header Identity Block */}
              <header className="pb-6 border-b border-[var(--border-subtle)]">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <h1
                      id="cv-modal-title"
                      className="m-0 text-[28px] sm:text-[34px] font-extrabold tracking-[-0.035em] leading-[1.08] text-[var(--text-primary)]"
                    >
                      {PROFILE.fullName}
                    </h1>
                    <p className="m-0 mt-1.5 text-[14.5px] sm:text-[15.5px] font-medium text-[var(--text-secondary)]">
                      {PROFILE.headline}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 font-mono-tech text-[11px] text-[var(--text-primary)] self-start md:self-auto">
                    <span className="w-1.5 h-1.5 rounded-full status-dot-live" />
                    <span>{CV_DATA.contacts.openToWork}</span>
                  </div>
                </div>

                {/* Verified Contact Strip */}
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
                    <span>{CV_DATA.contacts.location}</span>
                  </span>
                  <a
                    href={`mailto:${CV_DATA.contacts.email}`}
                    className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
                    <span>{CV_DATA.contacts.email}</span>
                  </a>
                  <a
                    href={CV_DATA.contacts.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Github className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
                    <span>github.com/Ahmad-Haassan</span>
                  </a>
                  <a
                    href={CV_DATA.contacts.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
                    <span>linkedin.com/in/ahmadhassan512</span>
                  </a>
                  <a
                    href={CV_DATA.contacts.livePortfolio}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
                    <span>Live Portfolio</span>
                  </a>
                </div>

                {/* Executive Summary */}
                <p className="m-0 mt-5 text-[14px] leading-[1.65] text-[var(--text-secondary)]">
                  {CV_DATA.summary}
                </p>
              </header>

              {/* Experience Section */}
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Briefcase className="w-4 h-4 text-[var(--text-tertiary)]" />
                  <h2 className="m-0 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                    EXPERIENCE
                  </h2>
                </div>

                <div className="space-y-5">
                  {CV_DATA.experience.map((exp) => (
                    <div
                      key={`${exp.company}-${exp.role}`}
                      className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                        <div>
                          <h3 className="m-0 text-[16.5px] font-bold text-[var(--text-primary)]">
                            {exp.role}
                          </h3>
                          <p className="m-0 mt-0.5 text-[13.5px] text-[var(--text-secondary)]">
                            {exp.company} · {exp.employmentType} · {exp.location}
                          </p>
                        </div>
                        <span className="font-mono-tech text-[11.5px] text-[var(--text-tertiary)] shrink-0">
                          {exp.dates} ({exp.duration})
                        </span>
                      </div>

                      <ul className="m-0 mt-3.5 pl-4 space-y-1.5 text-[13.5px] leading-[1.58] text-[var(--text-secondary)] list-disc">
                        {exp.highlights.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {exp.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2.5 py-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11.5px] text-[var(--text-secondary)]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Education & Coursework Section */}
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <GraduationCap className="w-4 h-4 text-[var(--text-tertiary)]" />
                  <h2 className="m-0 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                    EDUCATION &amp; COURSEWORK
                  </h2>
                </div>

                <div className="space-y-4">
                  {CV_DATA.education.map((edu) => (
                    <div
                      key={edu.institution}
                      className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                        <div>
                          <h3 className="m-0 text-[16.5px] font-bold text-[var(--text-primary)]">
                            {edu.institution}
                          </h3>
                          <p className="m-0 mt-0.5 text-[13.5px] font-medium text-[var(--text-secondary)]">
                            {edu.degree} · {edu.location}
                          </p>
                        </div>
                        <span className="font-mono-tech text-[11.5px] text-[var(--text-tertiary)] shrink-0">
                          {edu.dates}
                        </span>
                      </div>

                      <p className="m-0 mt-3 text-[13.5px] leading-[1.6] text-[var(--text-secondary)]">
                        {edu.description}
                      </p>

                      <div className="mt-4">
                        <div className="font-mono-tech text-[10px] uppercase tracking-[0.10em] text-[var(--text-tertiary)] mb-2">
                          Core Coursework
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {edu.coursework.map((course) => (
                            <div
                              key={course}
                              className="text-[13px] text-[var(--text-primary)] flex items-center gap-2"
                            >
                              <span className="w-1 h-1 rounded-full bg-[var(--text-tertiary)] shrink-0" />
                              <span>{course}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Verified LinkedIn Skills (All 19 Skills) */}
              <section>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[var(--text-tertiary)]" />
                    <h2 className="m-0 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                      VERIFIED LINKEDIN SKILLS
                    </h2>
                  </div>
                  <span className="font-mono-tech text-[11px] text-[var(--text-tertiary)]">
                    {CV_DATA.linkedinSkills.length} Skills
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {CV_DATA.linkedinSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 text-[12.5px] font-medium text-[var(--text-primary)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Grouped Engineering Stack Matrix */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CV_DATA.skillGroups.map((group) => (
                    <div
                      key={group.category}
                      className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/45"
                    >
                      <div className="font-mono-tech text-[10px] uppercase tracking-[0.09em] text-[var(--text-tertiary)] mb-2">
                        {group.category}
                      </div>
                      <p className="m-0 text-[12.5px] leading-[1.6] text-[var(--text-secondary)]">
                        {group.skills.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* GitHub Language Telemetry Bars */}
              <section>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-[var(--text-tertiary)]" />
                    <h2 className="m-0 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                      GITHUB LANGUAGE TELEMETRY
                    </h2>
                  </div>

                  <div className="font-mono-tech text-[11px] text-[var(--text-tertiary)]">
                    {CV_DATA.githubStats.totalPublicRepos} Public Repos ·{' '}
                    {formatBytesToMb(CV_DATA.githubStats.totalCodeBytes)} Code · Synced{' '}
                    {CV_DATA.githubStats.fetchedAt}
                  </div>
                </div>

                <div className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 space-y-4">
                  {/* Proportional Stacked Spectrum Bar */}
                  <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[var(--bg-surface-muted)]">
                    {CV_DATA.githubLanguages.map((lang) => (
                      <div
                        key={`stack-${lang.language}`}
                        style={{
                          width: `${lang.percentage}%`,
                          backgroundColor: lang.color,
                        }}
                        title={`${lang.language}: ${lang.percentage}%`}
                      />
                    ))}
                  </div>

                  {/* Individual Language Telemetry Rows */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                    {CV_DATA.githubLanguages.map((lang) => (
                      <div key={lang.language} className="space-y-1">
                        <div className="flex items-center justify-between text-[12.5px]">
                          <span className="inline-flex items-center gap-2 font-medium text-[var(--text-primary)]">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: lang.color }}
                            />
                            <span>{lang.language}</span>
                          </span>
                          <span className="font-mono-tech text-[11.5px] text-[var(--text-secondary)]">
                            {lang.percentage.toFixed(2)}%
                          </span>
                        </div>

                        <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.max(lang.percentage, 1.2)}%` }}
                            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: lang.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Flagship Projects with Verified Links */}
              <section>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h2 className="m-0 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                    FLAGSHIP PROJECTS (VERIFIED LINKS)
                  </h2>
                  <span className="font-mono-tech text-[11px] text-[var(--text-tertiary)]">
                    {flagshipProjects.length} Repositories
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {flagshipProjects.map((project) => (
                    <article
                      key={project.id}
                      className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                              {project.categoryBadge}
                            </div>
                            <h3 className="m-0 mt-0.5 text-[15px] font-bold text-[var(--text-primary)]">
                              {project.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              title={`GitHub repository: ${project.repoName}`}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                            >
                              <Github className="w-3 h-3" />
                              <span>Code</span>
                            </a>
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                title={`Live deployment: ${project.title}`}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                              >
                                <span>Live</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>

                        <p className="m-0 mt-2 text-[12.5px] leading-[1.55] text-[var(--text-secondary)]">
                          {project.subtitle}. {project.highlights[0]}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {project.features.map((feat) => (
                          <span
                            key={feat}
                            className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)]"
                          >
                            {feat}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* Print-Friendly Footer */}
              <footer className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[var(--text-tertiary)]">
                <span>
                  {PROFILE.fullName} · {PROFILE.email}
                </span>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
                >
                  <span>Verify live on github.com/Ahmad-Haassan</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </footer>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
