import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_STATE,
  LEARNING_RESOURCES,
  SAMPLE_INTERNSHIPS,
  SAMPLE_OPPORTUNITIES,
} from '../data/seedData';
import {
  calculateClarityChecklist,
  calculateLearningProgress,
  calculateRoadmapProgress,
  filterJobListings,
  filterLearningResources,
  filterOpportunities,
  getApplicationCounts,
  searchWorkspace,
} from './careerLogic';

test('calculateRoadmapProgress computes completed steps and percentage accurately', () => {
  const result = calculateRoadmapProgress(INITIAL_STATE.roadmap, ['step-1-1', 'step-1-2', 'step-1-3']);
  assert.equal(result.totalCount, 12);
  assert.equal(result.completedCount, 3);
  assert.equal(result.percentage, 25);
});

test('calculateLearningProgress ignores duplicate or unknown IDs', () => {
  const result = calculateLearningProgress(LEARNING_RESOURCES, ['res-ts', 'res-ts', 'unknown-id']);
  assert.equal(result.completedCount, 1);
  assert.equal(result.totalCount, LEARNING_RESOURCES.length);
});

test('calculateClarityChecklist reflects real user milestones', () => {
  const checklist = calculateClarityChecklist(INITIAL_STATE);
  assert.equal(checklist.totalMilestones, 6);
  assert.ok(checklist.completedMilestones >= 4);
  assert.equal(checklist.nextSuggestedAction.module, 'roadmap');
});

test('filterLearningResources filters by category, career track, and search query', () => {
  const pythonItems = filterLearningResources(
    LEARNING_RESOURCES,
    'python',
    'language',
    'Applied AI & Machine Learning Engineer'
  );
  assert.equal(pythonItems.length, 1);
  assert.equal(pythonItems[0].id, 'res-python');
});

test('filterOpportunities respects savedOnly and category filters', () => {
  const savedWorkshops = filterOpportunities(
    SAMPLE_OPPORTUNITIES,
    '',
    'Workshop',
    true,
    ['opp-workshop-1']
  );
  assert.equal(savedWorkshops.length, 1);
  assert.equal(savedWorkshops[0].id, 'opp-workshop-1');
});

test('filterJobListings filters by job type and work mode', () => {
  const remoteInternships = filterJobListings(SAMPLE_INTERNSHIPS, '', 'Internship', 'Remote');
  assert.equal(remoteInternships.length, 1);
  assert.equal(remoteInternships[0].id, 'job-sample-2');
});

test('getApplicationCounts summarizes pipeline statuses', () => {
  const counts = getApplicationCounts(INITIAL_STATE.applications);
  assert.equal(counts.Total, 2);
  assert.equal(counts.Interviewing, 1);
  assert.equal(counts.Saved, 1);
  assert.equal(counts.Offer, 0);
});

test('searchWorkspace returns relevant cross-module hits', () => {
  const hits = searchWorkspace(
    INITIAL_STATE,
    LEARNING_RESOURCES,
    SAMPLE_OPPORTUNITIES,
    SAMPLE_INTERNSHIPS,
    'TypeScript'
  );
  assert.ok(hits.length >= 2);
  assert.ok(hits.some((h) => h.module === 'learn'));
  assert.ok(hits.some((h) => h.module === 'build'));
});
