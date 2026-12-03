import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Check, Compass, Loader2, Sparkles } from 'lucide-react';
import { CURATED_CAREER_TRACKS } from '../data/seedData';
import { generateCareerRecommendations } from '../services/api';
import type { CareerRecommendation, ModuleId, StudentProfile } from '../types/career';

interface DiscoverModuleProps {
  profile: StudentProfile;
  recommendations: CareerRecommendation[];
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onSetRecommendations: (recs: CareerRecommendation[]) => void;
  onSelectTargetCareer: (title: string) => void;
  onNavigate: (module: ModuleId) => void;
}

export function DiscoverModule({
  profile,
  recommendations,
  onUpdateProfile,
  onSetRecommendations,
  onSelectTargetCareer,
  onNavigate,
}: DiscoverModuleProps) {
  const [branch, setBranch] = useState(profile.branch);
  const [education, setEducation] = useState(profile.education);
  const [year, setYear] = useState(profile.year);
  const [skillsText, setSkillsText] = useState(profile.skills.join(', '));
  const [interestsText, setInterestsText] = useState(profile.interests.join(', '));
  const [careerGoal, setCareerGoal] = useState(profile.careerGoal);
  const [aiSummary, setAiSummary] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [showCuratedCatalog, setShowCuratedCatalog] = useState(false);

  const parseTags = (text: string) =>
    text
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setError(null);

    if (!branch.trim() || !education.trim()) {
      setFormError('Please enter both your education degree and academic branch.');
      return;
    }

    const parsedSkills = parseTags(skillsText);
    const parsedInterests = parseTags(interestsText);

    onUpdateProfile({
      branch: branch.trim(),
      education: education.trim(),
      year: year.trim(),
      skills: parsedSkills,
      interests: parsedInterests,
      careerGoal: careerGoal.trim(),
    });

    setLoading(true);
    try {
      const result = await generateCareerRecommendations({
        branch: branch.trim(),
        education: education.trim(),
        year: year.trim(),
        skills: parsedSkills,
        interests: parsedInterests,
        careerGoal: careerGoal.trim(),
      });
      if (Array.isArray(result.recommendations) && result.recommendations.length > 0) {
        onSetRecommendations(result.recommendations);
        setAiSummary(result.summary || '');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate AI recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const handleChooseCareer = (title: string) => {
    onSelectTargetCareer(title);
  };

  const displayedList = showCuratedCatalog ? CURATED_CAREER_TRACKS : recommendations;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Discover Your Career Direction
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Share your academic branch, current skills, and interests. Gemini analyzes your profile to recommend clear, attainable career tracks.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0F172A] border border-white/[0.08] self-start">
          <button
            type="button"
            onClick={() => setShowCuratedCatalog(false)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              !showCuratedCatalog
                ? 'bg-violet-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            My Recommendations
          </button>
          <button
            type="button"
            onClick={() => setShowCuratedCatalog(true)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              showCuratedCatalog
                ? 'bg-violet-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Curated Tracks
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Intake Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-xl bg-[#0F172A] border border-white/[0.08] p-6 space-y-4"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-white/[0.06]">
            <Compass className="h-4 w-4 text-violet-300" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-white">Student Discovery Profile</h2>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="discover-education" className="block text-xs font-medium text-slate-300">
              Degree / Education Program
            </label>
            <input
              id="discover-education"
              type="text"
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="e.g., B.Tech in Computer Science"
              className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="discover-branch" className="block text-xs font-medium text-slate-300">
                Branch / Major
              </label>
              <input
                id="discover-branch"
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="e.g., Computer Science, ECE, Mechanical"
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="discover-year" className="block text-xs font-medium text-slate-300">
                Academic Year
              </label>
              <select
                id="discover-year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                <option value="1st Year (Freshman)">1st Year (Freshman)</option>
                <option value="2nd Year (Sophomore)">2nd Year (Sophomore)</option>
                <option value="3rd Year (Junior)">3rd Year (Junior)</option>
                <option value="4th Year (Senior)">4th Year (Senior)</option>
                <option value="Graduate / Master's">Graduate / Master&apos;s</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="discover-skills" className="block text-xs font-medium text-slate-300">
              Current Skills (comma separated)
            </label>
            <input
              id="discover-skills"
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="e.g., Python, HTML/CSS, SQL, Figma"
              className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="discover-interests" className="block text-xs font-medium text-slate-300">
              Interests & Topics You Enjoy (comma separated)
            </label>
            <input
              id="discover-interests"
              type="text"
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              placeholder="e.g., AI tools, UI design, Data analysis, Backend systems"
              className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="discover-goal" className="block text-xs font-medium text-slate-300">
              Career Goal or Confusion You Want Solved
            </label>
            <textarea
              id="discover-goal"
              rows={3}
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              placeholder="e.g., Confused between web dev and AI/ML; aiming for a summer internship."
              className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          {formError && (
            <div role="alert" className="flex items-start gap-2 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 px-4 py-2.5 text-sm font-medium text-white transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Analyzing profile with Gemini...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Recommend Career Paths with AI</span>
              </>
            )}
          </button>
        </form>

        {/* Recommendations Column */}
        <div className="lg:col-span-7 space-y-4">
          {aiSummary && !showCuratedCatalog && (
            <div className="rounded-xl bg-[#131D35] border border-violet-500/30 p-4 text-sm text-slate-200 leading-relaxed">
              {aiSummary}
            </div>
          )}

          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">
              {showCuratedCatalog ? 'Curated Career Track Directory' : 'Recommended Career Paths'}
            </h2>
            <span className="text-xs text-slate-400">
              Active target: <strong className="text-violet-300 font-medium">{profile.targetCareer}</strong>
            </span>
          </div>

          <div className="space-y-4">
            {displayedList.map((rec) => {
              const isSelected = profile.targetCareer.toLowerCase() === rec.title.toLowerCase();
              return (
                <article
                  key={rec.id}
                  className={`rounded-xl bg-[#0F172A] border p-6 space-y-4 transition-colors ${
                    isSelected ? 'border-violet-500/60' : 'border-white/[0.08]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400">
                        {rec.category} · {rec.estimatedRampWeeks} weeks ramp · {rec.demandOutlook}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-white">{rec.title}</h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleChooseCareer(rec.title)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                          : 'bg-white/[0.06] hover:bg-violet-600 text-white border border-white/[0.08]'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Selected Target</span>
                        </>
                      ) : (
                        <span>Select as Target Career</span>
                      )}
                    </button>
                  </div>

                  <p className="text-sm text-slate-200 leading-relaxed">{rec.fitReason}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.06] text-xs">
                    <div className="space-y-1">
                      <p className="font-medium text-slate-300">Core Skills to Build</p>
                      <p className="text-slate-400">{rec.coreSkills.join(' · ')}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-medium text-slate-300">Entry-Level & Intern Roles</p>
                      <p className="text-slate-400">{rec.entryRoles.join(' · ')}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-400">
                    <span>Typical work: {rec.dayInLife}</span>
                    {isSelected && (
                      <button
                        type="button"
                        onClick={() => onNavigate('roadmap')}
                        className="inline-flex items-center gap-1 font-medium text-violet-300 hover:text-violet-200 whitespace-nowrap"
                      >
                        <span>Go to Roadmap</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
