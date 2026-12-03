import { useState } from 'react';
import { Bookmark, BookmarkCheck, Calendar, Info, MapPin, Search } from 'lucide-react';
import { SAMPLE_OPPORTUNITIES } from '../data/seedData';
import type { OpportunityCategory } from '../types/career';
import { filterOpportunities } from '../utils/careerLogic';

interface OpportunitiesModuleProps {
  savedOpportunityIds: string[];
  onToggleSave: (id: string) => void;
}

const CATEGORIES: Array<OpportunityCategory | 'all'> = [
  'all',
  'Hackathon',
  'Workshop',
  'Competition',
  'Fellowship',
];

export function OpportunitiesModule({
  savedOpportunityIds,
  onToggleSave,
}: OpportunitiesModuleProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<OpportunityCategory | 'all'>('all');
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = filterOpportunities(
    SAMPLE_OPPORTUNITIES,
    query,
    category,
    savedOnly,
    savedOpportunityIds
  );

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Student Opportunities
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Discover hackathons, technical workshops, open-source sprints, and student fellowships to sharpen your skills outside coursework.
        </p>
      </div>

      {/* Explicit Sample Data Notice */}
      <div className="flex items-start gap-3 rounded-xl bg-[#131D35] border border-amber-500/30 p-4 text-sm text-amber-100">
        <Info className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong>Sample Opportunities:</strong> The events listed below are illustrative student opportunity templates for planning and bookmarking practice. Always verify official registration dates on organizer websites.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0F172A] border border-white/[0.08]">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                category === cat ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            aria-pressed={savedOnly}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap ${
              savedOnly
                ? 'bg-violet-600/20 border-violet-500/50 text-violet-200'
                : 'bg-[#0F172A] border-white/[0.08] text-slate-300 hover:text-white'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Saved ({savedOpportunityIds.length})</span>
          </button>

          <div className="relative">
            <label htmlFor="opp-search" className="sr-only">
              Search opportunities
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              id="opp-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search events or topics..."
              className="rounded-lg bg-[#0F172A] border border-white/[0.09] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 w-56"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-10 text-center space-y-3">
          <p className="text-base font-medium text-white">No opportunities match your filters</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
              setSavedOnly(false);
            }}
            className="rounded-lg bg-violet-600 hover:bg-violet-500 px-4 py-2 text-xs font-medium text-white"
          >
            Show All Sample Opportunities
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((opp) => {
            const isSaved = savedOpportunityIds.includes(opp.id);
            return (
              <article
                key={opp.id}
                className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-amber-300 font-medium">
                      Sample Opportunity · {opp.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-400 font-mono tabular-nums">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      Due {opp.deadline}
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-semibold text-white">{opp.title}</h2>
                  <p className="text-xs text-slate-400">
                    {opp.organizer} · <MapPin className="inline h-3 w-3 mr-0.5" aria-hidden="true" />
                    {opp.mode}
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">{opp.description}</p>
                  <p className="text-xs text-violet-300/90">Benefit: {opp.prizeOrBenefit}</p>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">{opp.tags.join(' · ')}</span>
                  <button
                    type="button"
                    onClick={() => onToggleSave(opp.id)}
                    aria-pressed={isSaved}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      isSaved
                        ? 'bg-violet-600 text-white'
                        : 'bg-white/[0.06] hover:bg-white/[0.12] text-slate-200'
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Save Event</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
