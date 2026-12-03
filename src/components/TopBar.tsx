import { useState } from 'react';
import { ArrowRight, Bot, Menu, Search, X } from 'lucide-react';
import type { ModuleId } from '../types/career';
import type { SearchHit } from '../utils/careerLogic';
import { NAV_ITEMS } from './Sidebar';

interface TopBarProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  onOpenMobileMenu: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchHits: SearchHit[];
}

export function TopBar({
  activeModule,
  onSelectModule,
  onOpenMobileMenu,
  searchQuery,
  onSearchChange,
  searchHits,
}: TopBarProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const currentNav = NAV_ITEMS.find((n) => n.id === activeModule) ?? NAV_ITEMS[0];
  const showResults = searchFocused && searchQuery.trim().length > 0;

  return (
    <header className="sticky top-0 z-30 bg-[#080D1A]/90 backdrop-blur-md border-b border-white/[0.08] no-print">
      <div className="flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-8 py-3.5">
        {/* Zone 1: Mobile Menu + Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden rounded-lg p-2 text-slate-300 hover:bg-white/5 hover:text-white"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="hidden sm:inline text-slate-400 whitespace-nowrap">CareerOS</span>
            <span className="hidden sm:inline text-slate-600" aria-hidden="true">/</span>
            <span className="font-display font-semibold text-white whitespace-nowrap truncate">
              {currentNav.label}
            </span>
          </div>
        </div>

        {/* Zone 2: Global Search across modules */}
        <div className="relative flex-1 max-w-md hidden md:block">
          <label htmlFor="workspace-search" className="sr-only">
            Search CareerOS roadmaps, skills, projects, opportunities, and internships
          </label>
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              id="workspace-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              placeholder="Search skills, roadmap steps, projects, roles..."
              className="w-full rounded-lg bg-[#0F172A] border border-white/[0.09] pl-9 pr-8 py-2 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-violet-500/60"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {showResults && (
            <div className="absolute left-0 right-0 mt-2 rounded-xl bg-[#0F172A] border border-white/[0.12] shadow-2xl overflow-hidden z-40">
              {searchHits.length === 0 ? (
                <div className="px-4 py-4 text-sm text-slate-400">
                  No matches found for &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                <ul className="divide-y divide-white/[0.06] max-h-80 overflow-y-auto">
                  {searchHits.map((hit) => (
                    <li key={hit.id}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onSelectModule(hit.module);
                          onSearchChange('');
                          setSearchFocused(false);
                        }}
                        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">{hit.title}</p>
                          <p className="text-xs text-slate-400 truncate">
                            {hit.moduleLabel} · {hit.subtitle}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onSelectModule('agent')}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 text-xs sm:text-sm font-medium text-white transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <Bot className="h-4 w-4" aria-hidden="true" />
            <span>Ask AI Agent</span>
          </button>
        </div>
      </div>
    </header>
  );
}
