import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllProjects, getAllResources, ROADMAP_TRACKS } from '../data/roadmaps';
import {
  calculatePhaseProgress,
  calculateTrackProgress,
  countStagePhases,
  estimateCompletionWeeks,
  filterProjects,
  filterResources,
  generateMarkdownExport,
  getNextRecommendedItem,
} from './roadmapMath';

test('both separate tracks embed tailored foundations and YouTube links on every step', () => {
  assert.equal(ROADMAP_TRACKS.length, 2);

  const cyber = ROADMAP_TRACKS[0];
  const aiml = ROADMAP_TRACKS[1];

  const cyberStages = countStagePhases(cyber);
  assert.equal(cyberStages.foundationPhases, 4);
  assert.equal(cyberStages.corePhases, 4);
  assert.equal(cyberStages.nonNegotiablePhases, 7);
  assert.equal(cyberStages.recommendedPhases, 1);

  const aimlStages = countStagePhases(aiml);
  assert.equal(aimlStages.foundationPhases, 5);
  assert.equal(aimlStages.corePhases, 3);
  assert.equal(aimlStages.nonNegotiablePhases, 7);
  assert.equal(aimlStages.recommendedPhases, 1);

  for (const track of ROADMAP_TRACKS) {
    assert.equal(track.phases.length, 8);
    for (const phase of track.phases) {
      assert.ok(phase.whyThisOrder.trim().length > 20);
      assert.ok(phase.nonNegotiables.length >= 2, `${phase.id} missing nonNegotiables`);
      assert.ok(phase.skillMap.length >= 2, `${phase.id} missing skillMap`);
      assert.ok(
        phase.resources.some((r) => r.required),
        `${phase.id} should have at least one required resource`,
      );
      assert.ok(
        phase.youtubeVideos.length >= 2,
        `${phase.id} should have at least two related YouTube links`,
      );
      for (const video of phase.youtubeVideos) {
        assert.match(video.url, /^https:\/\/www\.youtube\.com\//);
      }
    }
  }
});

test('calculatePhaseProgress computes milestone and project completion accurately', () => {
  const phase = ROADMAP_TRACKS[0].phases[0];
  const empty = calculatePhaseProgress(phase, [], []);
  assert.equal(empty.status, 'not_started');
  assert.equal(empty.percent, 0);
  assert.equal(empty.totalItems, phase.milestones.length + 1);

  const partial = calculatePhaseProgress(phase, [phase.milestones[0].id], []);
  assert.equal(partial.status, 'in_progress');
  assert.equal(partial.completedMilestones, 1);
  assert.equal(partial.projectDone, false);

  const full = calculatePhaseProgress(
    phase,
    phase.milestones.map((m) => m.id),
    [phase.project.id],
  );
  assert.equal(full.status, 'completed');
  assert.equal(full.percent, 100);
  assert.equal(full.projectDone, true);
});

test('estimateCompletionWeeks scales inversely with weekly pace', () => {
  const phases = ROADMAP_TRACKS[0].phases;
  const weeksAt5 = estimateCompletionWeeks(phases, 5);
  const weeksAt10 = estimateCompletionWeeks(phases, 10);
  const weeksAt20 = estimateCompletionWeeks(phases, 20);
  assert.ok(weeksAt5 > weeksAt10);
  assert.ok(weeksAt10 > weeksAt20);
  assert.equal(estimateCompletionWeeks(phases, 0), estimateCompletionWeeks(phases, 1));
});

test('calculateTrackProgress aggregates separate 8-step track totals cleanly', () => {
  const cyber = ROADMAP_TRACKS[0];
  const firstPhase = cyber.phases[0];
  const summary = calculateTrackProgress(
    cyber,
    firstPhase.milestones.map((m) => m.id),
    [firstPhase.project.id],
    10,
  );
  assert.equal(summary.completedPhases, 1);
  assert.equal(summary.completedProjects, 1);
  assert.equal(summary.totalPhases, 8);
  assert.equal(summary.totalProjects, 8);
  assert.ok(summary.percent > 0 && summary.percent < 100);

  const aimlSummary = calculateTrackProgress(ROADMAP_TRACKS[1], [], [], 10);
  assert.equal(aimlSummary.totalPhases, 8);
  assert.equal(aimlSummary.totalProjects, 8);
});

test('getNextRecommendedItem returns first incomplete milestone, then project, then complete', () => {
  const track = ROADMAP_TRACKS[1];
  const p1 = track.phases[0];

  const first = getNextRecommendedItem(track, [], []);
  assert.equal(first.kind, 'milestone');
  assert.equal(first.phase.id, p1.id);
  assert.equal(first.label, p1.milestones[0].label);

  const afterMilestones = getNextRecommendedItem(
    track,
    p1.milestones.map((m) => m.id),
    [],
  );
  assert.equal(afterMilestones.kind, 'project');
  assert.equal(afterMilestones.phase.id, p1.id);

  const allMilestones = track.phases.flatMap((p) => p.milestones.map((m) => m.id));
  const allProjects = track.phases.map((p) => p.project.id);
  const done = getNextRecommendedItem(track, allMilestones, allProjects);
  assert.equal(done.kind, 'complete');
});

test('filterResources filters by track, format, required flag, query, and bookmarks', () => {
  const all = getAllResources();
  const requiredOnly = filterResources(all, {
    track: 'all',
    format: 'all',
    query: '',
    onlyBookmarked: false,
    onlyRequired: true,
    bookmarkedIds: [],
  });
  assert.ok(requiredOnly.length > 0 && requiredOnly.length < all.length);
  assert.ok(requiredOnly.every((r) => r.required));

  const cyberGit = filterResources(all, {
    track: 'cybersecurity',
    format: 'Interactive Lab',
    query: 'github',
    onlyBookmarked: false,
    bookmarkedIds: [],
  });
  assert.ok(cyberGit.length >= 1);
  assert.ok(cyberGit.every((r) => r.trackId === 'cybersecurity'));

  const portswigger = filterResources(all, {
    track: 'all',
    format: 'all',
    query: 'portswigger',
    onlyBookmarked: false,
    bookmarkedIds: [],
  });
  assert.equal(portswigger.length, 1);
  assert.equal(portswigger[0].provider, 'PortSwigger');

  const bookmarked = filterResources(all, {
    track: 'all',
    format: 'all',
    query: '',
    onlyBookmarked: true,
    bookmarkedIds: [portswigger[0].id],
  });
  assert.equal(bookmarked.length, 1);
  assert.equal(bookmarked[0].id, portswigger[0].id);
});

test('filterProjects filters by track and completion status across all 16 projects', () => {
  const all = getAllProjects();
  assert.equal(all.length, 16);

  const cyberOnly = filterProjects(all, {
    track: 'cybersecurity',
    status: 'all',
    completedProjectIds: [],
  });
  assert.equal(cyberOnly.length, 8);

  const aimlOnly = filterProjects(all, {
    track: 'aiml',
    status: 'all',
    completedProjectIds: [],
  });
  assert.equal(aimlOnly.length, 8);

  const doneOnly = filterProjects(all, {
    track: 'all',
    status: 'completed',
    completedProjectIds: [all[0].id],
  });
  assert.equal(doneOnly.length, 1);
  assert.equal(doneOnly[0].id, all[0].id);

  const todoOnly = filterProjects(all, {
    track: 'all',
    status: 'todo',
    completedProjectIds: [all[0].id],
  });
  assert.equal(todoOnly.length, 15);
});

test('generateMarkdownExport includes stage, priority, non-negotiables, skill map, required resources, and YouTube videos', () => {
  const cyberP1 = ROADMAP_TRACKS[0].phases[0];
  const md = generateMarkdownExport(
    ROADMAP_TRACKS,
    [cyberP1.milestones[0].id],
    [cyberP1.project.id],
    { [cyberP1.id]: 'Installed Ubuntu 24.04 cleanly.' },
    8,
  );
  assert.match(md, /## Cybersecurity Track/);
  assert.match(md, /## AI & Machine Learning Track/);
  assert.match(md, /4 built-in foundation steps \+ 4 core steps/);
  assert.match(md, /5 built-in foundation steps \+ 3 core steps/);
  assert.match(md, /Foundation · Non-negotiable/);
  assert.match(md, /Non-negotiable to learn:/);
  assert.match(md, /How this builds your skills:/);
  assert.match(md, /\[Required\]/);
  assert.match(md, /YouTube Videos:/);
  assert.match(md, /Planned weekly study pace: 8 hours\/week/);
  assert.match(md, new RegExp(`\\[x\\] ${cyberP1.milestones[0].label.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
  assert.match(md, /Personal Notes: Installed Ubuntu 24\.04 cleanly\./);
});
