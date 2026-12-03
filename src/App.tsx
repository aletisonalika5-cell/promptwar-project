import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AgentModule } from './components/AgentModule';
import { BuildModule } from './components/BuildModule';
import { DiscoverModule } from './components/DiscoverModule';
import { IdentityModule } from './components/IdentityModule';
import { InternshipsModule } from './components/InternshipsModule';
import { LearnModule } from './components/LearnModule';
import { OpportunitiesModule } from './components/OpportunitiesModule';
import { RoadmapModule } from './components/RoadmapModule';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { WelcomeDashboard } from './components/WelcomeDashboard';
import { LEARNING_RESOURCES, SAMPLE_INTERNSHIPS, SAMPLE_OPPORTUNITIES } from './data/seedData';
import { useCareerState } from './hooks/useCareerState';
import type { ModuleId } from './types/career';
import { searchWorkspace } from './utils/careerLogic';

const VALID_MODULES: ModuleId[] = [
  'dashboard',
  'discover',
  'roadmap',
  'learn',
  'build',
  'opportunities',
  'identity',
  'internships',
  'agent',
];

function getInitialModule(): ModuleId {
  try {
    const params = new URLSearchParams(window.location.search);
    const mod = params.get('module') as ModuleId | null;
    if (mod && VALID_MODULES.includes(mod)) return mod;
  } catch {
    // Ignore URL parse error
  }
  return 'dashboard';
}

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>(getInitialModule);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const prefersReducedMotion = useReducedMotion();

  const {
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
  } = useCareerState();

  const searchHits = useMemo(
    () =>
      searchWorkspace(
        state,
        LEARNING_RESOURCES,
        SAMPLE_OPPORTUNITIES,
        SAMPLE_INTERNSHIPS,
        searchQuery
      ),
    [state, searchQuery]
  );

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return (
          <WelcomeDashboard
            state={state}
            onSelectModule={handleSelectModule}
            onResetDemoData={resetDemoData}
          />
        );
      case 'discover':
        return (
          <DiscoverModule
            profile={state.profile}
            recommendations={state.recommendations}
            onUpdateProfile={updateProfile}
            onSetRecommendations={setRecommendations}
            onSelectTargetCareer={selectTargetCareer}
            onNavigate={handleSelectModule}
          />
        );
      case 'roadmap':
        return (
          <RoadmapModule
            profile={state.profile}
            roadmap={state.roadmap}
            completedStepIds={state.completedStepIds}
            onToggleStep={toggleRoadmapStep}
            onSetRoadmap={setRoadmap}
            onSelectTargetCareer={selectTargetCareer}
          />
        );
      case 'learn':
        return (
          <LearnModule
            profile={state.profile}
            completedResourceIds={state.completedResourceIds}
            onToggleResource={toggleResourceCompleted}
          />
        );
      case 'build':
        return (
          <BuildModule
            profile={state.profile}
            projects={state.portfolioProjects}
            onAddProject={addPortfolioProject}
            onToggleStatus={toggleProjectStatus}
            onDeleteProject={deletePortfolioProject}
          />
        );
      case 'opportunities':
        return (
          <OpportunitiesModule
            savedOpportunityIds={state.savedOpportunityIds}
            onToggleSave={toggleSaveOpportunity}
          />
        );
      case 'identity':
        return (
          <IdentityModule
            profile={state.profile}
            resume={state.resume}
            projects={state.portfolioProjects}
            profileReview={state.profileReview}
            onUpdateProfile={updateProfile}
            onUpdateResume={updateResume}
            onSetProfileReview={setProfileReview}
          />
        );
      case 'internships':
        return (
          <InternshipsModule
            applications={state.applications}
            onTrackListing={trackJobListing}
            onAddCustomApplication={addCustomApplication}
            onUpdateStatus={updateApplicationStatus}
            onDeleteApplication={deleteApplication}
          />
        );
      case 'agent':
        return (
          <AgentModule
            state={state}
            onAppendMessage={appendChatMessage}
            onClearChat={clearChat}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex bg-[#080D1A] text-slate-100">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        profile={state.profile}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchHits={searchHits}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeModule={activeModule}
          onSelectModule={handleSelectModule}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchHits={searchHits}
        />

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderModule()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
