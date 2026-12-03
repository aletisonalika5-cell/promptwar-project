import { useState } from 'react';
import { CheckCircle2, Circle, ExternalLink, Search } from 'lucide-react';
import { LEARNING_RESOURCES } from '../data/seedData';
import type { ResourceCategory, StudentProfile } from '../types/career';
import { calculateLearningProgress, filterLearningResources } from '../utils/careerLogic';

interface LearnModuleProps {
  profile: StudentProfile;
  completedResourceIds: string[];
  onToggleResource: (id: string) => void;
}

const CATEGORY_TABS: Array<{ id: ResourceCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All Resources' },
  { id: 'language', label: 'Languages' },
  { id: 'skill', label: 'Technical Skills' },
  { id: 'course', label: 'Courses' },
  { id: 'documentation', label: 'Documentation' },
];

export function LearnModule({
  profile,
  completedResourceIds,
  onToggleResource,
}: LearnModuleProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ResourceCategory | 'all'>('all');
  const [trackFilter, setTrackFilter] = useState<'all' | 'target'>('all');

  const activeCareerFilter = trackFilter === 'target' ? profile.targetCareer : 'all';
  const filtered = filterLearningResources(
    LEARNING_RESOURCES,
    query,
    category,
    activeCareerFilter
  );
  const progress = calculateLearningProgress(LEARNING_RESOURCES, completedResourceIds);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Learn & Upskill Library
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Curated programming languages, core engineering skills, and open university courses to close gaps for{' '}
            <span className="font-medium text-white">{profile.targetCareer}</span>.
          </p>
        </div>

        <div className="rounded-xl bg-[#0F172A] border border-white/[0.08] px-4 py-3 flex items-center gap-4">
          <div>
            <p className="text-xs text-slate-400">Learning Progress</p>
            <p className="font-mono text-base font-bold text-white tabular-nums">
              {progress.completedCount}/{progress.totalCount} completed ({progress.percentage}%)
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0F172A] border border-white/[0.08]">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                category === tab.id
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0F172A] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setTrackFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                trackFilter === 'all' ? 'bg-white/[0.12] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              All Tracks
            </button>
            <button
              type="button"
              onClick={() => setTrackFilter('target')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                trackFilter === 'target' ? 'bg-white/[0.12] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              My Target Career
            </button>
          </div>

          <div className="relative">
            <label htmlFor="learn-search" className="sr-only">
              Search learning resources
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              id="learn-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter skills or courses..."
              className="rounded-lg bg-[#0F172A] border border-white/[0.09] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 w-56"
            />
          </div>
        </div>
      </div>

      {/* Resource Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-10 text-center space-y-3">
          <p className="text-base font-medium text-white">No matching resources found</p>
          <p className="text-sm text-slate-400">
            Try clearing your search filter or switching to &ldquo;All Tracks&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
              setTrackFilter('all');
            }}
            className="rounded-lg bg-violet-600 hover:bg-violet-500 px-4 py-2 text-xs font-medium text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((res) => {
            const done = completedResourceIds.includes(res.id);
            return (
              <article
                key={res.id}
                className={`rounded-xl bg-[#0F172A] border p-5 flex flex-col justify-between space-y-4 transition-colors ${
                  done ? 'border-emerald-500/35' : 'border-white/[0.08]'
                }`}
              >
                <div className="space-y-2">
                  <p className="text-xs text-slate-400">
                    {res.provider} · {res.level} · {res.duration}
                  </p>
                  <h2 className="font-display text-lg font-semibold text-white">{res.title}</h2>
                  <p className="text-sm text-slate-300 leading-relaxed">{res.description}</p>
                  <p className="text-xs text-slate-400 pt-1">
                    Tracks: {res.careerTracks.join(' · ')}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleResource(res.id)}
                    aria-pressed={done}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                      done ? 'text-emerald-300' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                        <span>Completed</span>
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4 text-slate-500" aria-hidden="true" />
                        <span>Mark Completed</span>
                      </>
                    )}
                  </button>

                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-violet-200 whitespace-nowrap"
                  >
                    <span>Open Resource</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
