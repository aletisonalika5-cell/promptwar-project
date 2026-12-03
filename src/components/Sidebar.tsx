import {
  ArrowRight,
  Bot,
  Briefcase,
  Compass,
  FileText,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  Map,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { ModuleId, StudentProfile } from '../types/career';
import type { SearchHit } from '../utils/careerLogic';

export interface NavItem {
  id: ModuleId;
  label: string;
  shortDesc: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Overview', shortDesc: 'Welcome & clarity progress', icon: LayoutDashboard },
  { id: 'discover', label: '1. Discover', shortDesc: 'Find your career fit', icon: Compass },
  { id: 'roadmap', label: '2. Career Roadmap', shortDesc: 'Step-by-step milestones', icon: Map },
  { id: 'learn', label: '3. Learn & Upskill', shortDesc: 'Languages & courses', icon: GraduationCap },
  { id: 'build', label: '4. Build & Showcase', shortDesc: 'Projects & portfolio', icon: FolderGit2 },
  { id: 'opportunities', label: '5. Opportunities', shortDesc: 'Hackathons & workshops', icon: Trophy },
  { id: 'identity', label: '6. Identity & Resume', shortDesc: 'Resume & LinkedIn polish', icon: FileText },
  { id: 'internships', label: '7. Internships & Jobs', shortDesc: 'Search & app tracker', icon: Briefcase },
  { id: 'agent', label: '8. AI Career Agent', shortDesc: 'Gemini career mentor', icon: Bot },
];

interface SidebarProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  profile: StudentProfile;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchHits: SearchHit[];
}

export function Sidebar({
  activeModule,
  onSelectModule,
  profile,
  mobileOpen,
  onCloseMobile,
  searchQuery,
  onSearchChange,
  searchHits,
}: SidebarProps) {
  const handlePick = (id: ModuleId) => {
    onSelectModule(id);
    onCloseMobile();
  };

  const renderNavContent = (isDrawer: boolean) => (
    <div className="flex h-full flex-col bg-[#0B1120] border-r border-white/[0.08]">
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/[0.08]">
        <button
          type="button"
          onClick={() => handlePick('dashboard')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-violet-400 rounded-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
            CareerOS
          </span>
        </button>

        {isDrawer && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {isDrawer && (
        <div className="px-3 pt-3 lg:hidden space-y-2">
          <div className="relative">
            <label htmlFor="mobile-workspace-search" className="sr-only">
              Search CareerOS
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              id="mobile-workspace-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search skills, roles, projects..."
              className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
          {searchQuery.trim().length > 0 && (
            <div className="rounded-lg bg-[#080D1A] border border-white/[0.08] max-h-48 overflow-y-auto divide-y divide-white/[0.06]">
              {searchHits.length === 0 ? (
                <p className="px-3 py-2 text-xs text-slate-400">No matches found.</p>
              ) : (
                searchHits.map((hit) => (
                  <button
                    key={hit.id}
                    type="button"
                    onClick={() => {
                      handlePick(hit.module);
                      onSearchChange('');
                    }}
                    className="w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-white/[0.04]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white truncate">{hit.title}</p>
                      <p className="text-[11px] text-slate-400 truncate">{hit.moduleLabel}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}

      <nav aria-label="Primary modules" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handlePick(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-violet-400 ${
                active
                  ? 'bg-gradient-to-r from-indigo-600/25 to-violet-600/20 text-white border border-violet-500/35'
                  : 'text-slate-300 hover:bg-white/[0.05] hover:text-white border border-transparent'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${active ? 'text-violet-300' : 'text-slate-400'}`}
                aria-hidden="true"
              />
              <span className="text-sm font-medium truncate whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/[0.08]">
        <button
          type="button"
          onClick={() => handlePick('identity')}
          className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[#111A2E] border border-white/[0.07] hover:border-violet-500/35 transition-colors text-left"
        >
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            referrerPolicy="no-referrer"
            className="h-9 w-9 rounded-lg object-cover shrink-0 bg-slate-800"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">{profile.name}</p>
            <p className="text-xs text-slate-400 truncate">
              {profile.targetCareer || profile.branch}
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen no-print">
        {renderNavContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw]">{renderNavContent(true)}</div>
        </div>
      )}
    </>
  );
}
