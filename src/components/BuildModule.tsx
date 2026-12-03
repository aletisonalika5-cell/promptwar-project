import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, ExternalLink, FolderGit2, Plus, Trash2 } from 'lucide-react';
import { PROJECT_IDEAS } from '../data/seedData';
import type { PortfolioProject, ProjectIdea, StudentProfile } from '../types/career';

interface BuildModuleProps {
  profile: StudentProfile;
  projects: PortfolioProject[];
  onAddProject: (project: Omit<PortfolioProject, 'id' | 'createdAt'>) => void;
  onToggleStatus: (id: string) => void;
  onDeleteProject: (id: string) => void;
}

export function BuildModule({
  profile,
  projects,
  onAddProject,
  onToggleStatus,
  onDeleteProject,
}: BuildModuleProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [techStackText, setTechStackText] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [status, setStatus] = useState<'In Progress' | 'Completed'>('Completed');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setFormError('Project title and description are required.');
      return;
    }
    setFormError(null);
    onAddProject({
      title: title.trim(),
      tagline: tagline.trim() || 'Student portfolio build',
      description: description.trim(),
      techStack: techStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      repoUrl: repoUrl.trim(),
      liveUrl: liveUrl.trim(),
      status,
    });
    setTitle('');
    setTagline('');
    setDescription('');
    setTechStackText('');
    setRepoUrl('');
    setLiveUrl('');
    setShowAddForm(false);
  };

  const handleStartIdea = (idea: ProjectIdea) => {
    onAddProject({
      title: idea.title,
      tagline: `${idea.track} · ${idea.difficulty} Project`,
      description: `${idea.summary} Target outcome: ${idea.outcome}`,
      techStack: idea.techStack,
      repoUrl: '',
      liveUrl: '',
      status: 'In Progress',
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Build & Portfolio Showcase
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Proof beats certificates. Pick an industry-relevant project idea or showcase completed builds for recruiters.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{showAddForm ? 'Close Project Form' : 'Add Portfolio Project'}</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-[#0F172A] border border-violet-500/40 p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-semibold text-white">Add Project to Showcase</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="proj-title" className="block text-xs font-medium text-slate-300">
                Project Title
              </label>
              <input
                id="proj-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Campus Lost & Found Portal"
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3.5 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="proj-tagline" className="block text-xs font-medium text-slate-300">
                One-Line Tagline
              </label>
              <input
                id="proj-tagline"
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g., Searchable portal helping 500+ students recover items"
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3.5 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="proj-desc" className="block text-xs font-medium text-slate-300">
              Problem Solved & Technical Architecture
            </label>
            <textarea
              id="proj-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what you built, your architecture choices, and measurable results."
              className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3.5 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="proj-stack" className="block text-xs font-medium text-slate-300">
                Tech Stack (comma separated)
              </label>
              <input
                id="proj-stack"
                type="text"
                value={techStackText}
                onChange={(e) => setTechStackText(e.target.value)}
                placeholder="React, TypeScript, Express, PostgreSQL"
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3.5 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="proj-repo" className="block text-xs font-medium text-slate-300">
                GitHub / Repository URL (optional)
              </label>
              <input
                id="proj-repo"
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3.5 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="proj-status" className="block text-xs font-medium text-slate-300">
                Project Status
              </label>
              <select
                id="proj-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'In Progress' | 'Completed')}
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3.5 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
              </select>
            </div>
          </div>

          {formError && <p role="alert" className="text-xs text-rose-300">{formError}</p>}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-violet-600 hover:bg-violet-500 px-4 py-2 text-xs font-medium text-white"
            >
              Save Project
            </button>
          </div>
        </form>
      )}

      {/* Student Portfolio Gallery */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-white">
            Your Portfolio Showcase ({projects.length})
          </h2>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-10 text-center space-y-3">
            <p className="text-base font-medium text-white">Your portfolio is empty</p>
            <p className="text-sm text-slate-400">
              Start one of the suggested projects below or add your own coursework build.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((proj) => (
              <article
                key={proj.id}
                className="rounded-xl bg-[#0F172A] border border-white/[0.08] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {proj.imageUrl ? (
                    <div className="aspect-[4/3] w-full bg-[#131D35] overflow-hidden border-b border-white/[0.06]">
                      <img
                        src={proj.imageUrl}
                        alt={proj.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#131D35] to-[#1E1B4B] border-b border-white/[0.06] flex flex-col items-center justify-center p-6 text-center">
                      <FolderGit2 className="h-8 w-8 text-violet-300 mb-2" aria-hidden="true" />
                      <p className="font-display text-sm font-semibold text-white">{proj.title}</p>
                    </div>
                  )}

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={
                          proj.status === 'Completed' ? 'text-emerald-300 font-medium' : 'text-amber-300 font-medium'
                        }
                      >
                        {proj.status}
                      </span>
                      <span className="text-slate-400 font-mono tabular-nums">{proj.createdAt}</span>
                    </div>

                    <h3 className="font-display text-lg font-semibold text-white">{proj.title}</h3>
                    <p className="text-xs text-violet-300/90">{proj.tagline}</p>
                    <p className="text-sm text-slate-300 leading-relaxed">{proj.description}</p>

                    {proj.techStack.length > 0 && (
                      <p className="text-xs text-slate-400 pt-1">
                        Stack: {proj.techStack.join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-white/[0.06] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(proj.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white"
                    >
                      {proj.status === 'Completed' ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                      )}
                      <span>{proj.status === 'Completed' ? 'Mark In Progress' : 'Mark Completed'}</span>
                    </button>

                    {proj.repoUrl && (
                      <a
                        href={proj.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-violet-200"
                      >
                        <span>Repo</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteProject(proj.id)}
                    aria-label={`Delete project ${proj.title}`}
                    className="p-1.5 text-slate-400 hover:text-rose-300 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Suggested Project Ideas */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">
            Suggested Build Ideas for {profile.targetCareer} & Related Tracks
          </h2>
          <p className="text-sm text-slate-400">
            Click &ldquo;Start in Portfolio&rdquo; to add an idea directly to your active build queue.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PROJECT_IDEAS.map((idea) => (
            <article
              key={idea.id}
              className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <p className="text-xs text-slate-400">
                  {idea.track} · {idea.difficulty} · Est. {idea.estimatedWeeks} weeks
                </p>
                <h3 className="font-display text-lg font-semibold text-white">{idea.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{idea.summary}</p>
                <p className="text-xs text-slate-400">Outcome: {idea.outcome}</p>
                <p className="text-xs text-violet-300/90">Suggested stack: {idea.techStack.join(' · ')}</p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleStartIdea(idea)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] hover:bg-violet-600 text-white px-3.5 py-2 text-xs font-medium transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Start in Portfolio</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
