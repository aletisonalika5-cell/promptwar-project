import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  Map,
  Sparkles,
} from 'lucide-react';
import { CURATED_CAREER_TRACKS } from '../data/seedData';
import { generateAiRoadmap } from '../services/api';
import type { CareerRoadmap, StudentProfile } from '../types/career';
import { calculateRoadmapProgress } from '../utils/careerLogic';

interface RoadmapModuleProps {
  profile: StudentProfile;
  roadmap: CareerRoadmap;
  completedStepIds: string[];
  onToggleStep: (stepId: string) => void;
  onSetRoadmap: (roadmap: CareerRoadmap, resetCompleted?: boolean) => void;
  onSelectTargetCareer: (title: string) => void;
}

export function RoadmapModule({
  profile,
  roadmap,
  completedStepIds,
  onToggleStep,
  onSetRoadmap,
  onSelectTargetCareer,
}: RoadmapModuleProps) {
  const [careerInput, setCareerInput] = useState(profile.targetCareer || roadmap.careerTitle);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const progress = calculateRoadmapProgress(roadmap, completedStepIds);
  const needsSync =
    profile.targetCareer.trim() &&
    profile.targetCareer.toLowerCase() !== roadmap.careerTitle.toLowerCase();

  const handleGenerate = async (targetTitle: string) => {
    const cleanTitle = targetTitle.trim();
    if (!cleanTitle) {
      setError('Enter a target career role to generate a roadmap.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const result = await generateAiRoadmap({
        careerTitle: cleanTitle,
        branch: profile.branch,
        year: profile.year,
        currentSkills: profile.skills,
        goal: profile.careerGoal,
      });
      onSelectTargetCareer(result.careerTitle || cleanTitle);
      onSetRoadmap(
        {
          careerTitle: result.careerTitle || cleanTitle,
          overview: result.overview,
          generatedAt: new Date().toISOString().slice(0, 10),
          source: 'ai',
          phases: result.phases,
        },
        true
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate roadmap right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Career Learning Roadmap
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Step-by-step milestones tailored to your chosen career. Check off steps as you build real deliverables.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="roadmap-career-input" className="sr-only">
            Target career for roadmap
          </label>
          <input
            id="roadmap-career-input"
            type="text"
            value={careerInput}
            onChange={(e) => setCareerInput(e.target.value)}
            placeholder="Target career role..."
            className="rounded-lg bg-[#0F172A] border border-white/[0.1] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 w-64"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => handleGenerate(careerInput)}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 px-4 py-2 text-sm font-medium text-white transition-all whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Generate AI Roadmap</span>
              </>
            )}
          </button>
        </div>
      </div>

      {needsSync && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[#131D35] border border-violet-500/35 p-4">
          <p className="text-sm text-slate-200">
            Your active target career in Discover is{' '}
            <strong className="text-white">{profile.targetCareer}</strong>, while this roadmap shows{' '}
            <strong className="text-white">{roadmap.careerTitle}</strong>.
          </p>
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setCareerInput(profile.targetCareer);
              void handleGenerate(profile.targetCareer);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Generate Roadmap for {profile.targetCareer}</span>
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Roadmap Summary Header */}
      <section className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Map className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
              <span>
                {roadmap.source === 'ai' ? 'AI-Generated Plan' : 'Curated Foundation Plan'} · Updated{' '}
                {roadmap.generatedAt}
              </span>
            </div>
            <h2 className="font-display text-xl font-semibold text-white">{roadmap.careerTitle}</h2>
          </div>

          <div className="text-left sm:text-right">
            <p className="font-mono text-lg font-bold text-violet-300 tabular-nums">
              {progress.percentage}% Complete
            </p>
            <p className="text-xs text-slate-400 tabular-nums">
              {progress.completedCount} of {progress.totalCount} steps completed
            </p>
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">{roadmap.overview}</p>

        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-400">
          <span>Quick switch role:</span>
          {CURATED_CAREER_TRACKS.map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => setCareerInput(track.title)}
              className="px-2.5 py-1 rounded-md bg-white/[0.04] hover:bg-white/[0.1] text-slate-200 transition-colors"
            >
              {track.title}
            </button>
          ))}
        </div>
      </section>

      {/* Phases */}
      <div className="space-y-6">
        {roadmap.phases.map((phase) => {
          const phaseCompleted = phase.steps.filter((s) => completedStepIds.includes(s.id)).length;
          return (
            <section
              key={phase.id}
              className="rounded-xl bg-[#0F172A] border border-white/[0.08] overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {phase.phaseTitle}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {phase.durationLabel} · {phase.focusSummary}
                  </p>
                </div>
                <span className="font-mono text-xs font-medium text-violet-300 tabular-nums whitespace-nowrap">
                  {phaseCompleted}/{phase.steps.length} done
                </span>
              </div>

              <ul className="divide-y divide-white/[0.06]">
                {phase.steps.map((step) => {
                  const done = completedStepIds.includes(step.id);
                  return (
                    <li key={step.id}>
                      <button
                        type="button"
                        onClick={() => onToggleStep(step.id)}
                        aria-pressed={done}
                        className="w-full px-6 py-4 flex items-start gap-4 text-left hover:bg-white/[0.025] transition-colors"
                      >
                        <span className="mt-0.5 shrink-0">
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                          ) : (
                            <Circle className="h-5 w-5 text-slate-500" aria-hidden="true" />
                          )}
                        </span>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p
                              className={`text-sm font-medium ${
                                done ? 'text-slate-400 line-through' : 'text-white'
                              }`}
                            >
                              {step.title}
                            </p>
                            <span className="inline-flex items-center gap-1 text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              {step.estimatedHours}h
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                            {step.description}
                          </p>
                          <p className="text-xs text-violet-300/90 pt-0.5">
                            Deliverable: {step.deliverable}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
