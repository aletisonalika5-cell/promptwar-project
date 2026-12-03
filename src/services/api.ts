import type {
  AiProfileReview,
  CareerRecommendation,
  CareerRoadmap,
  ChatMessage,
  ResumeData,
  StudentProfile,
} from '../types/career';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export async function fetchAiHealth(): Promise<{ ok: boolean; aiConfigured: boolean }> {
  const res = await fetch('/api/health');
  if (!res.ok) {
    return { ok: false, aiConfigured: false };
  }
  return res.json();
}

export interface DiscoverRequest {
  branch: string;
  education: string;
  year: string;
  skills: string[];
  interests: string[];
  careerGoal: string;
}

export interface DiscoverResponse {
  summary: string;
  recommendations: CareerRecommendation[];
}

export function generateCareerRecommendations(payload: DiscoverRequest): Promise<DiscoverResponse> {
  return postJson<DiscoverResponse>('/api/ai/discover', payload);
}

export interface RoadmapRequest {
  careerTitle: string;
  branch: string;
  year: string;
  currentSkills: string[];
  goal: string;
}

export interface RoadmapResponse {
  careerTitle: string;
  overview: string;
  phases: CareerRoadmap['phases'];
}

export function generateAiRoadmap(payload: RoadmapRequest): Promise<RoadmapResponse> {
  return postJson<RoadmapResponse>('/api/ai/roadmap', payload);
}

export function requestProfileReview(payload: {
  profile: StudentProfile;
  resume: ResumeData;
  targetCareer: string;
}): Promise<AiProfileReview> {
  return postJson<AiProfileReview>('/api/ai/profile-review', payload);
}

export interface ChatContext {
  name: string;
  education: string;
  branch: string;
  year: string;
  targetCareer: string;
  skills: string[];
  completedSteps: number;
  totalSteps: number;
  projectCount: number;
  applicationCount: number;
}

export function sendAgentMessage(payload: {
  messages: Array<Pick<ChatMessage, 'role' | 'text'>>;
  studentContext: ChatContext;
}): Promise<{ reply: string }> {
  return postJson<{ reply: string }>('/api/ai/chat', payload);
}
