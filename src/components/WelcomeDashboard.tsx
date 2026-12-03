import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Circle,
  Compass,
  FileText,
  FolderGit2,
  GraduationCap,
  Map,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { LEARNING_RESOURCES, SAMPLE_INTERNSHIPS, SAMPLE_OPPORTUNITIES } from '../data/seedData';
import type { CareerOSState, ModuleId } from '../types/career';
import {
  calculateClarityChecklist,
  calculateLearningProgress,
  calculateRoadmapProgress,
  getApplicationCounts,
} from '../utils/careerLogic';

interface WelcomeDashboardProps {
  state: CareerOSState;
  onSelectModule: (id: ModuleId) => void;
  onResetDemoData: () => void;
}

const MODULE_CARDS: Array<{
  id: ModuleId;
  stepLabel: string;
  title: string;
  summary: string;
  icon: typeof Compass;
}> = [
  {
    id: 'discover',
    stepLabel: 'Module 01',
    title: 'Discover',
    summary: 'Match your branch, skills, and interests to realistic career tracks using AI.',
    icon: Compass,
  },
  {
    id: 'roadmap',
    stepLabel: 'Module 02',
    title: 'Career Roadmap',
    summary: 'Follow a phased, week-by-week learning plan tailored to your target role.',
    icon: Map,
  },
  {
    id: 'learn',
    stepLabel: 'Module 03',
    title: 'Learn & Upskill',
    summary: 'Build fluency with curated languages, technical skills, and free courses.',
    icon: GraduationCap,
  },
  {
    id: 'build',
    stepLabel: 'Module 04',
    title: 'Build & Showcase',
    summary: 'Turn project ideas into portfolio case studies with live links and stack tags.',
    icon: FolderGit2,
  },
  {
    id: 'opportunities',
    stepLabel: 'Module 05',
    title: 'Opportunities',
    summary: 'Explore sample hackathons, workshops, competitions, and student fellowships.',
    icon: Trophy,
  },
  {
    id: 'identity',
    stepLabel: 'Module 06',
    title: 'Professional Identity',
    summary: 'Edit your 1-page student resume and run an AI LinkedIn positioning review.',
    icon: FileText,
  },
  {
    id: 'internships',
    stepLabel: 'Module 07',
    title: 'Internships & Jobs',
    summary: 'Filter sample roles and manage your real internship application pipeline.',
    icon: Briefcase,
  },
  {
    id: 'agent',
    stepLabel: 'Module 08',
    title: 'AI Career Agent',
    summary: 'Ask career questions, clarify roadmaps, and prep for interviews with Gemini.',
    icon: Bot,
  },
];

export function WelcomeDashboard({
  state,
  onSelectModule,
  onResetDemoData,
}: WelcomeDashboardProps) {
  const roadmapProgress = calculateRoadmapProgress(state.roadmap, state.completedStepIds);
  const learningProgress = calculateLearningProgress(LEARNING_RESOURCES, state.completedResourceIds);
  const clarity = calculateClarityChecklist(state);
  const appCounts = getApplicationCounts(state.applications);
  const completedProjects = state.portfolioProjects.filter((p) => p.status === 'Completed').length;

  const firstIncompletePhase = state.roadmap.phases.find((phase) =>
    phase.steps.some((step) => !state.completedStepIds.includes(step.id))
  );
  const nextStep = firstIncompletePhase?.steps.find(
    (step) => !state.completedStepIds.includes(step.id)
  );

  return (
    <div className="space-y-8">
      {/* Hero / Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0F172A] border border-white/[0.08] p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-indigo-600/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs font-medium text-violet-300">
              {state.profile.education} · {state.profile.year} · {state.profile.university}
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Welcome back, {state.profile.name.split(' ')[0]}. Move from career confusion to clarity.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Your active target track is{' '}
              <span className="font-semibold text-white">{state.profile.targetCareer}</span>.{' '}
              {clarity.nextSuggestedAction.label} to keep building momentum.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectModule(clarity.nextSuggestedAction.module)}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-5 py-2.5 text-sm font-medium text-white transition-all whitespace-nowrap"
              >
                <span>Continue Next Step</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSelectModule('discover')}
                className="inline-flex items-center gap-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors whitespace-nowrap"
              >
                <span>Update Career Profile</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-xl bg-[#080D1A]/75 border border-white/[0.08] p-5 space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-xs font-medium text-slate-300 whitespace-nowrap">
                Career Clarity
              </span>
              <span className="font-mono text-sm font-semibold text-violet-300 tabular-nums whitespace-nowrap">
                {clarity.percentage}% · {clarity.completedMilestones}/{clarity.totalMilestones}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                style={{ width: `${clarity.percentage}%` }}
              />
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Computed directly from your selected career, roadmap steps, learned skills, portfolio, resume, and tracked applications.
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section aria-label="Progress metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-5 space-y-1.5">
          <p className="text-xs font-medium text-slate-400">Roadmap Completion</p>
          <p className="font-display text-2xl font-bold text-white tabular-nums">
            {roadmapProgress.percentage}%
          </p>
          <p className="text-xs text-slate-400 tabular-nums">
            {roadmapProgress.completedCount} of {roadmapProgress.totalCount} milestones done
          </p>
        </div>

        <div className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-5 space-y-1.5">
          <p className="text-xs font-medium text-slate-400">Skills & Courses</p>
          <p className="font-display text-2xl font-bold text-white tabular-nums">
            {learningProgress.completedCount}/{learningProgress.totalCount}
          </p>
          <p className="text-xs text-slate-400 tabular-nums">
            {learningProgress.percentage}% of curated resources completed
          </p>
        </div>

        <div className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-5 space-y-1.5">
          <p className="text-xs font-medium text-slate-400">Portfolio Showcase</p>
          <p className="font-display text-2xl font-bold text-white tabular-nums">
            {completedProjects} Completed
          </p>
          <p className="text-xs text-slate-400 tabular-nums">
            {state.portfolioProjects.length} total projects · {state.savedOpportunityIds.length} saved opportunities
          </p>
        </div>

        <div className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-5 space-y-1.5">
          <p className="text-xs font-medium text-slate-400">Application Pipeline</p>
          <p className="font-display text-2xl font-bold text-white tabular-nums">
            {appCounts.Total} Tracked
          </p>
          <p className="text-xs text-slate-400 tabular-nums">
            {appCounts.Interviewing} interviewing · {appCounts.Applied} applied · {appCounts.Saved} saved
          </p>
        </div>
      </section>

      {/* Split Focus: Next Roadmap Milestone + Sample Highlights */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl bg-[#0F172A] border border-white/[0.08] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-white">
                Up Next on Your {state.roadmap.careerTitle} Roadmap
              </h2>
              <button
                type="button"
                onClick={() => onSelectModule('roadmap')}
                className="text-xs font-medium text-violet-300 hover:text-violet-200 whitespace-nowrap"
              >
                Open Full Roadmap
              </button>
            </div>
            {nextStep && firstIncompletePhase ? (
              <div className="pt-2 space-y-2">
                <p className="text-xs text-slate-400">
                  {firstIncompletePhase.phaseTitle} · {firstIncompletePhase.durationLabel}
                </p>
                <div className="flex items-start gap-3 pt-1">
                  <Circle className="h-5 w-5 text-violet-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-base font-medium text-white">{nextStep.title}</p>
                    <p className="text-sm text-slate-300 leading-relaxed">{nextStep.description}</p>
                    <p className="text-xs text-slate-400 pt-1">
                      Deliverable: {nextStep.deliverable} · Est. {nextStep.estimatedHours} hrs
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 pt-2 text-emerald-300">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <p className="text-sm">
                  Every milestone in your current roadmap is complete. Generate an advanced roadmap or prepare applications!
                </p>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              Your skills: {state.profile.skills.join(' · ') || 'Add skills in Discover'}
            </span>
            <button
              type="button"
              onClick={() => onSelectModule('roadmap')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white bg-white/[0.06] hover:bg-white/[0.12] px-3 py-1.5 rounded-lg transition-colors"
            >
              <span>Mark Progress</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-[#0F172A] border border-white/[0.08] p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-white">Workspace Highlights</h2>
              <span className="text-xs text-amber-300/90">Sample Data Included</span>
            </div>
            <ul className="divide-y divide-white/[0.06] text-sm">
              <li className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-slate-100 truncate">{SAMPLE_OPPORTUNITIES[0].title}</p>
                  <p className="text-xs text-slate-400 truncate">
                    Sample Opportunity · {SAMPLE_OPPORTUNITIES[0].category} · Due {SAMPLE_OPPORTUNITIES[0].deadline}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectModule('opportunities')}
                  className="text-xs font-medium text-violet-300 hover:text-violet-200 shrink-0"
                >
                  View
                </button>
              </li>
              <li className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-slate-100 truncate">{SAMPLE_INTERNSHIPS[0].role}</p>
                  <p className="text-xs text-slate-400 truncate">
                    Sample Listing · {SAMPLE_INTERNSHIPS[0].location}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectModule('internships')}
                  className="text-xs font-medium text-violet-300 hover:text-violet-200 shrink-0"
                >
                  Track
                </button>
              </li>
            </ul>
          </div>

          <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
            <span className="text-xs text-slate-400">Progress saves automatically to browser storage</span>
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Demo</span>
            </button>
          </div>
        </div>
      </section>

      {/* All 8 Modules Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">All 8 CareerOS Modules</h2>
            <p className="text-sm text-slate-400">
              Jump directly to any stage of your career clarity workflow.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MODULE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectModule(card.id)}
                className="group rounded-xl bg-[#0F172A] border border-white/[0.08] hover:border-violet-500/45 p-5 text-left transition-all duration-150 flex flex-col justify-between space-y-4 focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">{card.stepLabel}</span>
                    <Icon
                      className="h-4 w-4 text-violet-300 group-hover:translate-x-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-display text-base font-semibold text-white group-hover:text-violet-200 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{card.summary}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-violet-300">
                  <span>Open module</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
