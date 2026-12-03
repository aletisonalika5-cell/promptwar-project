import type {
  ApplicationStatus,
  CareerOSState,
  CareerRoadmap,
  JobApplication,
  JobListing,
  LearningResource,
  ModuleId,
  OpportunityCategory,
  OpportunityItem,
  ResourceCategory,
} from '../types/career';

export interface ProgressMetrics {
  completedCount: number;
  totalCount: number;
  percentage: number;
}

export interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  module: ModuleId;
  moduleLabel: string;
}

export function calculateRoadmapProgress(
  roadmap: CareerRoadmap,
  completedStepIds: string[]
): ProgressMetrics {
  const allSteps = roadmap.phases.flatMap((phase) => phase.steps);
  const totalCount = allSteps.length;
  if (totalCount === 0) {
    return { completedCount: 0, totalCount: 0, percentage: 0 };
  }
  const completedSet = new Set(completedStepIds);
  const completedCount = allSteps.filter((step) => completedSet.has(step.id)).length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percentage };
}

export function calculateLearningProgress(
  resources: LearningResource[],
  completedResourceIds: string[]
): ProgressMetrics {
  const totalCount = resources.length;
  if (totalCount === 0) {
    return { completedCount: 0, totalCount: 0, percentage: 0 };
  }
  const completedSet = new Set(completedResourceIds);
  const completedCount = resources.filter((res) => completedSet.has(res.id)).length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percentage };
}

export function calculateClarityChecklist(state: CareerOSState): {
  completedMilestones: number;
  totalMilestones: number;
  percentage: number;
  nextSuggestedAction: { label: string; module: ModuleId };
} {
  const roadmapProgress = calculateRoadmapProgress(state.roadmap, state.completedStepIds);
  const completedProjects = state.portfolioProjects.filter((p) => p.status === 'Completed').length;

  const checks = [
    {
      done: Boolean(state.profile.targetCareer.trim()),
      label: 'Select a target career path in Discover',
      module: 'discover' as ModuleId,
    },
    {
      done: roadmapProgress.completedCount >= 3,
      label: 'Complete at least 3 Career Roadmap milestones',
      module: 'roadmap' as ModuleId,
    },
    {
      done: state.completedResourceIds.length >= 2,
      label: 'Complete 2 foundational skills in Learn & Upskill',
      module: 'learn' as ModuleId,
    },
    {
      done: completedProjects >= 2,
      label: 'Publish 2 completed projects in Build & Showcase',
      module: 'build' as ModuleId,
    },
    {
      done: Boolean(state.resume.summary.trim() && state.resume.experiences.length > 0),
      label: 'Complete your Resume summary & experience',
      module: 'identity' as ModuleId,
    },
    {
      done: state.applications.length >= 1,
      label: 'Track at least 1 internship or job target',
      module: 'internships' as ModuleId,
    },
  ];

  const completedMilestones = checks.filter((c) => c.done).length;
  const totalMilestones = checks.length;
  const percentage = Math.round((completedMilestones / totalMilestones) * 100);
  const firstPending = checks.find((c) => !c.done);

  return {
    completedMilestones,
    totalMilestones,
    percentage,
    nextSuggestedAction: firstPending
      ? { label: firstPending.label, module: firstPending.module }
      : { label: 'Ask AI Career Agent for mock interview coaching', module: 'agent' },
  };
}

export function filterLearningResources(
  resources: LearningResource[],
  query: string,
  category: ResourceCategory | 'all',
  careerFilter: string
): LearningResource[] {
  const q = query.trim().toLowerCase();
  return resources.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    const matchesCareer =
      careerFilter === 'all' ||
      item.careerTracks.some((track) => track.toLowerCase() === careerFilter.toLowerCase());
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.provider.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.careerTracks.some((t) => t.toLowerCase().includes(q));
    return matchesCategory && matchesCareer && matchesQuery;
  });
}

export function filterOpportunities(
  items: OpportunityItem[],
  query: string,
  category: OpportunityCategory | 'all',
  savedOnly: boolean,
  savedIds: string[]
): OpportunityItem[] {
  const q = query.trim().toLowerCase();
  const savedSet = new Set(savedIds);
  return items.filter((item) => {
    const matchesCat = category === 'all' || item.category === category;
    const matchesSaved = !savedOnly || savedSet.has(item.id);
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.organizer.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.tags.some((tag) => tag.toLowerCase().includes(q));
    return matchesCat && matchesSaved && matchesQuery;
  });
}

export function filterJobListings(
  jobs: JobListing[],
  query: string,
  jobType: 'all' | 'Internship' | 'New Grad',
  workMode: 'all' | 'Remote' | 'Hybrid' | 'On-Site'
): JobListing[] {
  const q = query.trim().toLowerCase();
  return jobs.filter((job) => {
    const matchesType = jobType === 'all' || job.type === jobType;
    const matchesMode = workMode === 'all' || job.workMode === workMode;
    const matchesQuery =
      !q ||
      job.role.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      job.location.toLowerCase().includes(q) ||
      job.careerTrack.toLowerCase().includes(q) ||
      job.requirements.some((req) => req.toLowerCase().includes(q));
    return matchesType && matchesMode && matchesQuery;
  });
}

export function getApplicationCounts(
  applications: JobApplication[]
): Record<ApplicationStatus | 'Total', number> {
  const counts: Record<ApplicationStatus | 'Total', number> = {
    Total: applications.length,
    Saved: 0,
    Applied: 0,
    Interviewing: 0,
    Offer: 0,
    Archived: 0,
  };
  for (const app of applications) {
    counts[app.status] += 1;
  }
  return counts;
}

export function searchWorkspace(
  state: CareerOSState,
  resources: LearningResource[],
  opportunities: OpportunityItem[],
  jobs: JobListing[],
  rawQuery: string
): SearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const hits: SearchHit[] = [];

  for (const phase of state.roadmap.phases) {
    for (const step of phase.steps) {
      if (
        step.title.toLowerCase().includes(q) ||
        step.description.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `roadmap-${step.id}`,
          title: step.title,
          subtitle: phase.phaseTitle,
          module: 'roadmap',
          moduleLabel: 'Career Roadmap',
        });
      }
    }
  }

  for (const res of resources) {
    if (
      res.title.toLowerCase().includes(q) ||
      res.provider.toLowerCase().includes(q) ||
      res.description.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `learn-${res.id}`,
        title: res.title,
        subtitle: `${res.provider} · ${res.level}`,
        module: 'learn',
        moduleLabel: 'Learn & Upskill',
      });
    }
  }

  for (const proj of state.portfolioProjects) {
    if (
      proj.title.toLowerCase().includes(q) ||
      proj.techStack.some((t) => t.toLowerCase().includes(q))
    ) {
      hits.push({
        id: `build-${proj.id}`,
        title: proj.title,
        subtitle: proj.techStack.join(', '),
        module: 'build',
        moduleLabel: 'Build & Showcase',
      });
    }
  }

  for (const opp of opportunities) {
    if (
      opp.title.toLowerCase().includes(q) ||
      opp.category.toLowerCase().includes(q) ||
      opp.tags.some((t) => t.toLowerCase().includes(q))
    ) {
      hits.push({
        id: `opp-${opp.id}`,
        title: opp.title,
        subtitle: `${opp.category} · Sample Opportunity`,
        module: 'opportunities',
        moduleLabel: 'Opportunities',
      });
    }
  }

  for (const job of jobs) {
    if (
      job.role.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      job.careerTrack.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `job-${job.id}`,
        title: job.role,
        subtitle: `${job.company} · ${job.type}`,
        module: 'internships',
        moduleLabel: 'Internships & Jobs',
      });
    }
  }

  return hits.slice(0, 10);
}
