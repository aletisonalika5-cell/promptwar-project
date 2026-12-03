import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  FileText,
  Linkedin,
  Loader2,
  Plus,
  Printer,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { requestProfileReview } from '../services/api';
import type {
  AiProfileReview,
  PortfolioProject,
  ResumeData,
  ResumeExperience,
  StudentProfile,
} from '../types/career';

interface IdentityModuleProps {
  profile: StudentProfile;
  resume: ResumeData;
  projects: PortfolioProject[];
  profileReview: AiProfileReview | null;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onUpdateResume: (patch: Partial<ResumeData>) => void;
  onSetProfileReview: (review: AiProfileReview | null) => void;
}

export function IdentityModule({
  profile,
  resume,
  projects,
  profileReview,
  onUpdateProfile,
  onUpdateResume,
  onSetProfileReview,
}: IdentityModuleProps) {
  const [newRole, setNewRole] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [newPeriod, setNewPeriod] = useState('');
  const [newBullet, setNewBullet] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleAddExperience = (e: FormEvent) => {
    e.preventDefault();
    if (!newRole.trim() || !newOrg.trim()) return;
    const item: ResumeExperience = {
      id: `exp-${Date.now()}`,
      role: newRole.trim(),
      organization: newOrg.trim(),
      period: newPeriod.trim() || '2026',
      bullets: newBullet.trim() ? [newBullet.trim()] : ['Contributed to team deliverables and engineering tasks.'],
    };
    onUpdateResume({ experiences: [...resume.experiences, item] });
    setNewRole('');
    setNewOrg('');
    setNewPeriod('');
    setNewBullet('');
  };

  const handleDeleteExperience = (id: string) => {
    onUpdateResume({
      experiences: resume.experiences.filter((exp) => exp.id !== id),
    });
  };

  const handleRunAiReview = async () => {
    setReviewError(null);
    setReviewLoading(true);
    try {
      const review = await requestProfileReview({
        profile,
        resume,
        targetCareer: profile.targetCareer,
      });
      onSetProfileReview(review);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to run AI profile review.');
    } finally {
      setReviewLoading(false);
    }
  };

  const handleCopy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Professional Identity & Resume Builder
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Build a crisp 1-page student resume, export or print to PDF, and get AI-powered LinkedIn headline and bullet improvements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] px-4 py-2 text-xs sm:text-sm font-medium text-white whitespace-nowrap"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>

          <button
            type="button"
            disabled={reviewLoading}
            onClick={handleRunAiReview}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 px-4 py-2 text-xs sm:text-sm font-medium text-white whitespace-nowrap"
          >
            {reviewLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Reviewing with AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>AI Resume & LinkedIn Review</span>
              </>
            )}
          </button>
        </div>
      </div>

      {reviewError && (
        <div role="alert" className="flex items-start gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 text-sm text-rose-200 no-print">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" aria-hidden="true" />
          <span>{reviewError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left: Profile & Resume Editor */}
        <div className="xl:col-span-6 space-y-6 no-print">
          <section className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-white/[0.06]">
              <FileText className="h-4 w-4 text-violet-300" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-white">Student Profile & Links</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="id-name" className="block text-xs font-medium text-slate-300">
                  Full Name
                </label>
                <input
                  id="id-name"
                  type="text"
                  value={profile.name}
                  onChange={(e) => onUpdateProfile({ name: e.target.value })}
                  className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="id-email" className="block text-xs font-medium text-slate-300">
                  Student Email
                </label>
                <input
                  id="id-email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => onUpdateProfile({ email: e.target.value })}
                  className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="id-university" className="block text-xs font-medium text-slate-300">
                  University / College
                </label>
                <input
                  id="id-university"
                  type="text"
                  value={profile.university}
                  onChange={(e) => onUpdateProfile({ university: e.target.value })}
                  className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="id-gpa" className="block text-xs font-medium text-slate-300">
                  GPA / CGPA
                </label>
                <input
                  id="id-gpa"
                  type="text"
                  value={resume.gpa}
                  onChange={(e) => onUpdateResume({ gpa: e.target.value })}
                  className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="id-headline" className="block text-xs font-medium text-slate-300">
                Resume & Profile Headline
              </label>
              <input
                id="id-headline"
                type="text"
                value={resume.headline}
                onChange={(e) => onUpdateResume({ headline: e.target.value })}
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="id-summary" className="block text-xs font-medium text-slate-300">
                Professional Summary
              </label>
              <textarea
                id="id-summary"
                rows={3}
                value={resume.summary}
                onChange={(e) => onUpdateResume({ summary: e.target.value })}
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="id-skills" className="block text-xs font-medium text-slate-300">
                Technical Skills (comma separated)
              </label>
              <input
                id="id-skills"
                type="text"
                value={profile.skills.join(', ')}
                onChange={(e) =>
                  onUpdateProfile({
                    skills: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="TypeScript, React, Python, SQL, Git"
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="id-linkedin" className="block text-xs font-medium text-slate-300">
                  LinkedIn Handle
                </label>
                <input
                  id="id-linkedin"
                  type="text"
                  value={resume.linkedinUrl}
                  onChange={(e) => onUpdateResume({ linkedinUrl: e.target.value })}
                  className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="id-github" className="block text-xs font-medium text-slate-300">
                  GitHub Handle
                </label>
                <input
                  id="id-github"
                  type="text"
                  value={resume.githubUrl}
                  onChange={(e) => onUpdateResume({ githubUrl: e.target.value })}
                  className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="id-location" className="block text-xs font-medium text-slate-300">
                  Location
                </label>
                <input
                  id="id-location"
                  type="text"
                  value={resume.location}
                  onChange={(e) => onUpdateResume({ location: e.target.value })}
                  className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>
          </section>

          {/* Experience Editor */}
          <section className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">
              Experience & Leadership ({resume.experiences.length})
            </h2>

            <ul className="space-y-3">
              {resume.experiences.map((exp) => (
                <li
                  key={exp.id}
                  className="rounded-lg bg-[#080D1A] border border-white/[0.06] p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-white">
                      {exp.role} · <span className="text-slate-300">{exp.organization}</span>
                    </p>
                    <p className="text-xs text-slate-400">{exp.period}</p>
                    <ul className="list-disc list-inside text-xs text-slate-300 space-y-0.5 pt-1">
                      {exp.bullets.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteExperience(exp.id)}
                    aria-label={`Remove ${exp.role}`}
                    className="p-1 text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>

            <form onSubmit={handleAddExperience} className="pt-3 border-t border-white/[0.06] space-y-3">
              <p className="text-xs font-medium text-slate-300">Add Experience / Club Role</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="Role (e.g. Lab TA)"
                  aria-label="New role title"
                  className="rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                />
                <input
                  type="text"
                  value={newOrg}
                  onChange={(e) => setNewOrg(e.target.value)}
                  placeholder="Organization"
                  aria-label="Organization"
                  className="rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                />
                <input
                  type="text"
                  value={newPeriod}
                  onChange={(e) => setNewPeriod(e.target.value)}
                  placeholder="Dates (e.g. Fall 2026)"
                  aria-label="Dates"
                  className="rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newBullet}
                  onChange={(e) => setNewBullet(e.target.value)}
                  placeholder="Impact bullet (e.g. Built automated grading script reducing review time by 30%)"
                  aria-label="Impact bullet point"
                  className="flex-1 rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-violet-600 hover:bg-violet-500 px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Right: Live Resume Preview & LinkedIn Improvement */}
        <div className="xl:col-span-6 space-y-6">
          {/* Formatted Resume Sheet */}
          <article className="print-only-resume rounded-xl bg-white text-slate-900 p-7 sm:p-8 shadow-xl space-y-5">
            <header className="border-b border-slate-200 pb-4 space-y-1">
              <h2 className="font-display text-2xl font-bold text-slate-900">{profile.name}</h2>
              <p className="text-sm font-medium text-indigo-700">{resume.headline}</p>
              <p className="text-xs text-slate-600">
                {resume.location} · {profile.email} · {resume.linkedinUrl} · {resume.githubUrl}
              </p>
            </header>

            <section className="space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Summary</h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{resume.summary}</p>
            </section>

            <section className="space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Education</h3>
              <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                <p className="font-semibold text-slate-900">
                  {profile.university} — {profile.education}
                </p>
                <span className="text-slate-600 font-mono tabular-nums whitespace-nowrap">
                  {profile.year} · GPA {resume.gpa}
                </span>
              </div>
            </section>

            <section className="space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Technical Skills</h3>
              <p className="text-xs sm:text-sm text-slate-700">
                {profile.skills.join(' · ') || 'Add skills in Discover'}
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Experience</h3>
              {resume.experiences.map((exp) => (
                <div key={exp.id} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                    <p className="font-semibold text-slate-900">
                      {exp.role} — {exp.organization}
                    </p>
                    <span className="text-slate-500 text-xs whitespace-nowrap">{exp.period}</span>
                  </div>
                  <ul className="list-disc list-inside text-xs text-slate-700 space-y-0.5">
                    {exp.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>

            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Selected Portfolio Projects
              </h3>
              {projects.slice(0, 3).map((proj) => (
                <div key={proj.id} className="space-y-0.5">
                  <p className="text-xs sm:text-sm font-semibold text-slate-900">
                    {proj.title}{' '}
                    <span className="font-normal text-slate-500">
                      ({proj.techStack.join(', ')})
                    </span>
                  </p>
                  <p className="text-xs text-slate-700">{proj.description}</p>
                </div>
              ))}
            </section>
          </article>

          {/* LinkedIn Improvement & AI Critique Panel */}
          <section className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-6 space-y-4 no-print">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Linkedin className="h-4 w-4 text-violet-300" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-white">
                  LinkedIn Profile Improvement & AI Feedback
                </h2>
              </div>
            </div>

            {!profileReview ? (
              <div className="space-y-3 text-sm text-slate-300">
                <p>
                  Click <strong>AI Resume & LinkedIn Review</strong> above to receive tailored bullet rewrites, a stronger LinkedIn headline, and an optimized About summary for{' '}
                  <span className="text-white font-medium">{profile.targetCareer}</span>.
                </p>
                <ul className="space-y-1.5 text-xs text-slate-400 list-disc list-inside">
                  <li>Include your target role and 3 core technologies in your LinkedIn headline.</li>
                  <li>Pin your top 2 completed portfolio projects in LinkedIn&apos;s Featured section.</li>
                  <li>Quantify impact in every resume bullet (users served, latency reduced, hours saved).</li>
                </ul>
              </div>
            ) : (
              <div className="space-y-5 text-sm">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-violet-300">Recommended LinkedIn Headline</p>
                    <button
                      type="button"
                      onClick={() => handleCopy('headline', profileReview.linkedinHeadline)}
                      className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white"
                    >
                      {copiedField === 'headline' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="rounded-lg bg-[#080D1A] border border-white/[0.08] p-3 text-slate-100">
                    {profileReview.linkedinHeadline}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-violet-300">Recommended LinkedIn About Draft</p>
                    <button
                      type="button"
                      onClick={() => handleCopy('about', profileReview.linkedinAbout)}
                      className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white"
                    >
                      {copiedField === 'about' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="rounded-lg bg-[#080D1A] border border-white/[0.08] p-3 text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                    {profileReview.linkedinAbout}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-emerald-300">Resume Strengths</p>
                    <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                      {profileReview.resumeStrengths.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-amber-300">Priority Improvements</p>
                    <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                      {profileReview.resumeImprovements.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-violet-300">Rewritten Impact Bullets</p>
                  <ul className="list-disc list-inside text-xs text-slate-200 space-y-1">
                    {profileReview.improvedBullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
