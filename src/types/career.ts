export type ModuleId =
  | 'dashboard'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'build'
  | 'opportunities'
  | 'identity'
  | 'internships'
  | 'agent';

export interface StudentProfile {
  name: string;
  email: string;
  university: string;
  education: string;
  branch: string;
  year: string;
  skills: string[];
  interests: string[];
  careerGoal: string;
  targetCareer: string;
  avatarUrl: string;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  category: string;
  fitReason: string;
  dayInLife: string;
  coreSkills: string[];
  entryRoles: string[];
  estimatedRampWeeks: number;
  demandOutlook: string;
}

export interface RoadmapStep {
  id: string;
  title: string;
  description: string;
  deliverable: string;
  estimatedHours: number;
}

export interface RoadmapPhase {
  id: string;
  phaseTitle: string;
  durationLabel: string;
  focusSummary: string;
  steps: RoadmapStep[];
}

export interface CareerRoadmap {
  careerTitle: string;
  overview: string;
  generatedAt: string;
  source: 'curated' | 'ai';
  phases: RoadmapPhase[];
}

export type ResourceCategory = 'language' | 'skill' | 'course' | 'documentation';

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  category: ResourceCategory;
  careerTracks: string[];
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  url: string;
  description: string;
}

export interface ProjectIdea {
  id: string;
  title: string;
  track: string;
  difficulty: 'Starter' | 'Intermediate' | 'Capstone';
  estimatedWeeks: number;
  techStack: string[];
  summary: string;
  outcome: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  tagline: string;
  description: string;
  techStack: string[];
  repoUrl: string;
  liveUrl: string;
  imageUrl?: string;
  status: 'In Progress' | 'Completed';
  createdAt: string;
}

export type OpportunityCategory = 'Hackathon' | 'Workshop' | 'Competition' | 'Fellowship';

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  deadline: string;
  mode: 'Remote' | 'Hybrid' | 'In-Person';
  prizeOrBenefit: string;
  description: string;
  tags: string[];
  isSample: true;
}

export interface ResumeExperience {
  id: string;
  role: string;
  organization: string;
  period: string;
  bullets: string[];
}

export interface ResumeData {
  headline: string;
  summary: string;
  location: string;
  gpa: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  experiences: ResumeExperience[];
  achievements: string[];
}

export interface AiProfileReview {
  resumeStrengths: string[];
  resumeImprovements: string[];
  improvedBullets: string[];
  linkedinHeadline: string;
  linkedinAbout: string;
  linkedinChecklist: string[];
}

export type ApplicationStatus = 'Saved' | 'Applied' | 'Interviewing' | 'Offer' | 'Archived';

export interface JobListing {
  id: string;
  role: string;
  company: string;
  location: string;
  type: 'Internship' | 'New Grad';
  workMode: 'Remote' | 'Hybrid' | 'On-Site';
  careerTrack: string;
  stipendOrSalary: string;
  postedLabel: string;
  description: string;
  requirements: string[];
  isSample: true;
}

export interface JobApplication {
  id: string;
  jobId?: string;
  role: string;
  company: string;
  location: string;
  type: 'Internship' | 'New Grad';
  status: ApplicationStatus;
  updatedAt: string;
  notes: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isError?: boolean;
}

export interface CareerOSState {
  profile: StudentProfile;
  recommendations: CareerRecommendation[];
  roadmap: CareerRoadmap;
  completedStepIds: string[];
  completedResourceIds: string[];
  portfolioProjects: PortfolioProject[];
  savedOpportunityIds: string[];
  resume: ResumeData;
  profileReview: AiProfileReview | null;
  applications: JobApplication[];
  chatMessages: ChatMessage[];
}
