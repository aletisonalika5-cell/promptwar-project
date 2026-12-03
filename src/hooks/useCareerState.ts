import { useEffect, useState } from 'react';
import { INITIAL_STATE } from '../data/seedData';
import type {
  AiProfileReview,
  ApplicationStatus,
  CareerOSState,
  CareerRecommendation,
  CareerRoadmap,
  ChatMessage,
  JobApplication,
  JobListing,
  PortfolioProject,
  ResumeData,
  StudentProfile,
} from '../types/career';

const STORAGE_KEY = 'careeros_student_workspace_v1';

function loadInitialState(): CareerOSState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<CareerOSState>;
    return {
      profile: { ...INITIAL_STATE.profile, ...(parsed.profile ?? {}) },
      recommendations:
        Array.isArray(parsed.recommendations) && parsed.recommendations.length > 0
          ? parsed.recommendations
          : INITIAL_STATE.recommendations,
      roadmap: parsed.roadmap?.phases ? parsed.roadmap : INITIAL_STATE.roadmap,
      completedStepIds: Array.isArray(parsed.completedStepIds)
        ? parsed.completedStepIds
        : INITIAL_STATE.completedStepIds,
      completedResourceIds: Array.isArray(parsed.completedResourceIds)
        ? parsed.completedResourceIds
        : INITIAL_STATE.completedResourceIds,
      portfolioProjects: Array.isArray(parsed.portfolioProjects)
        ? parsed.portfolioProjects
        : INITIAL_STATE.portfolioProjects,
      savedOpportunityIds: Array.isArray(parsed.savedOpportunityIds)
        ? parsed.savedOpportunityIds
        : INITIAL_STATE.savedOpportunityIds,
      resume: { ...INITIAL_STATE.resume, ...(parsed.resume ?? {}) },
      profileReview: parsed.profileReview ?? null,
      applications: Array.isArray(parsed.applications)
        ? parsed.applications
        : INITIAL_STATE.applications,
      chatMessages:
        Array.isArray(parsed.chatMessages) && parsed.chatMessages.length > 0
          ? parsed.chatMessages
          : INITIAL_STATE.chatMessages,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function useCareerState() {
  const [state, setState] = useState<CareerOSState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const updateProfile = (patch: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const setRecommendations = (recommendations: CareerRecommendation[]) => {
    setState((prev) => ({ ...prev, recommendations }));
  };

  const selectTargetCareer = (careerTitle: string) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, targetCareer: careerTitle },
    }));
  };

  const setRoadmap = (roadmap: CareerRoadmap, resetCompleted = true) => {
    setState((prev) => ({
      ...prev,
      roadmap,
      completedStepIds: resetCompleted ? [] : prev.completedStepIds,
    }));
  };

  const toggleRoadmapStep = (stepId: string) => {
    setState((prev) => {
      const exists = prev.completedStepIds.includes(stepId);
      return {
        ...prev,
        completedStepIds: exists
          ? prev.completedStepIds.filter((id) => id !== stepId)
          : [...prev.completedStepIds, stepId],
      };
    });
  };

  const toggleResourceCompleted = (resourceId: string) => {
    setState((prev) => {
      const exists = prev.completedResourceIds.includes(resourceId);
      return {
        ...prev,
        completedResourceIds: exists
          ? prev.completedResourceIds.filter((id) => id !== resourceId)
          : [...prev.completedResourceIds, resourceId],
      };
    });
  };

  const addPortfolioProject = (project: Omit<PortfolioProject, 'id' | 'createdAt'>) => {
    const newProject: PortfolioProject = {
      ...project,
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      portfolioProjects: [newProject, ...prev.portfolioProjects],
    }));
  };

  const toggleProjectStatus = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      portfolioProjects: prev.portfolioProjects.map((proj) =>
        proj.id === projectId
          ? { ...proj, status: proj.status === 'Completed' ? 'In Progress' : 'Completed' }
          : proj
      ),
    }));
  };

  const deletePortfolioProject = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      portfolioProjects: prev.portfolioProjects.filter((proj) => proj.id !== projectId),
    }));
  };

  const toggleSaveOpportunity = (opportunityId: string) => {
    setState((prev) => {
      const exists = prev.savedOpportunityIds.includes(opportunityId);
      return {
        ...prev,
        savedOpportunityIds: exists
          ? prev.savedOpportunityIds.filter((id) => id !== opportunityId)
          : [...prev.savedOpportunityIds, opportunityId],
      };
    });
  };

  const updateResume = (patch: Partial<ResumeData>) => {
    setState((prev) => ({
      ...prev,
      resume: { ...prev.resume, ...patch },
    }));
  };

  const setProfileReview = (review: AiProfileReview | null) => {
    setState((prev) => ({ ...prev, profileReview: review }));
  };

  const trackJobListing = (job: JobListing, status: ApplicationStatus = 'Saved') => {
    setState((prev) => {
      const existing = prev.applications.find((app) => app.jobId === job.id);
      if (existing) {
        return {
          ...prev,
          applications: prev.applications.map((app) =>
            app.id === existing.id
              ? { ...app, status, updatedAt: new Date().toISOString().slice(0, 10) }
              : app
          ),
        };
      }
      const newApp: JobApplication = {
        id: `app-${Date.now()}`,
        jobId: job.id,
        role: job.role,
        company: job.company,
        location: job.location,
        type: job.type,
        status,
        updatedAt: new Date().toISOString().slice(0, 10),
        notes: 'Added from sample discovery catalog.',
      };
      return {
        ...prev,
        applications: [newApp, ...prev.applications],
      };
    });
  };

  const addCustomApplication = (input: {
    role: string;
    company: string;
    location: string;
    type: 'Internship' | 'New Grad';
    status: ApplicationStatus;
    notes: string;
  }) => {
    const newApp: JobApplication = {
      id: `app-${Date.now()}`,
      role: input.role,
      company: input.company,
      location: input.location,
      type: input.type,
      status: input.status,
      updatedAt: new Date().toISOString().slice(0, 10),
      notes: input.notes,
    };
    setState((prev) => ({
      ...prev,
      applications: [newApp, ...prev.applications],
    }));
  };

  const updateApplicationStatus = (appId: string, status: ApplicationStatus) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((app) =>
        app.id === appId
          ? { ...app, status, updatedAt: new Date().toISOString().slice(0, 10) }
          : app
      ),
    }));
  };

  const deleteApplication = (appId: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.filter((app) => app.id !== appId),
    }));
  };

  const appendChatMessage = (message: ChatMessage) => {
    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, message],
    }));
  };

  const clearChat = () => {
    setState((prev) => ({
      ...prev,
      chatMessages: INITIAL_STATE.chatMessages,
    }));
  };

  const resetDemoData = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  };

  return {
    state,
    updateProfile,
    setRecommendations,
    selectTargetCareer,
    setRoadmap,
    toggleRoadmapStep,
    toggleResourceCompleted,
    addPortfolioProject,
    toggleProjectStatus,
    deletePortfolioProject,
    toggleSaveOpportunity,
    updateResume,
    setProfileReview,
    trackJobListing,
    addCustomApplication,
    updateApplicationStatus,
    deleteApplication,
    appendChatMessage,
    clearChat,
    resetDemoData,
  };
}
