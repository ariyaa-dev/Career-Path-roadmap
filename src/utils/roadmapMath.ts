import {
  FreeResource,
  HandsOnProject,
  PhaseStatus,
  ResourceFormat,
  RoadmapPhase,
  RoadmapTrack,
  TrackId,
} from '../types';

export interface PhaseProgressSummary {
  completedMilestones: number;
  totalMilestones: number;
  projectDone: boolean;
  completedItems: number;
  totalItems: number;
  percent: number;
  status: PhaseStatus;
}

export interface TrackProgressSummary {
  completedMilestones: number;
  totalMilestones: number;
  completedProjects: number;
  totalProjects: number;
  completedPhases: number;
  totalPhases: number;
  completedItems: number;
  totalItems: number;
  percent: number;
  totalHours: number;
  estimatedWeeks: number;
}

export function calculatePhaseProgress(
  phase: RoadmapPhase,
  completedMilestones: string[],
  completedProjects: string[],
): PhaseProgressSummary {
  const milestoneSet = new Set(completedMilestones);
  const projectSet = new Set(completedProjects);

  const doneMilestones = phase.milestones.filter((m) => milestoneSet.has(m.id)).length;
  const totalMilestones = phase.milestones.length;
  const projectDone = projectSet.has(phase.project.id);

  const completedItems = doneMilestones + (projectDone ? 1 : 0);
  const totalItems = totalMilestones + 1;
  const percent = totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100);

  let status: PhaseStatus = 'not_started';
  if (completedItems === totalItems && totalItems > 0) {
    status = 'completed';
  } else if (completedItems > 0) {
    status = 'in_progress';
  }

  return {
    completedMilestones: doneMilestones,
    totalMilestones,
    projectDone,
    completedItems,
    totalItems,
    percent,
    status,
  };
}

export function estimateCompletionWeeks(phases: RoadmapPhase[], hoursPerWeek: number): number {
  const safePace = Math.max(1, hoursPerWeek);
  const totalHours = phases.reduce((sum, phase) => sum + phase.baseHours, 0);
  return Math.max(1, Math.ceil(totalHours / safePace));
}

export function calculateTrackProgress(
  track: RoadmapTrack,
  completedMilestones: string[],
  completedProjects: string[],
  hoursPerWeek: number,
): TrackProgressSummary {
  let doneMilestones = 0;
  let totalMilestones = 0;
  let doneProjects = 0;
  let donePhases = 0;
  let totalHours = 0;

  for (const phase of track.phases) {
    const summary = calculatePhaseProgress(phase, completedMilestones, completedProjects);
    doneMilestones += summary.completedMilestones;
    totalMilestones += summary.totalMilestones;
    if (summary.projectDone) doneProjects += 1;
    if (summary.status === 'completed') donePhases += 1;
    totalHours += phase.baseHours;
  }

  const totalProjects = track.phases.length;
  const completedItems = doneMilestones + doneProjects;
  const totalItems = totalMilestones + totalProjects;
  const percent = totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100);

  return {
    completedMilestones: doneMilestones,
    totalMilestones,
    completedProjects: doneProjects,
    totalProjects,
    completedPhases: donePhases,
    totalPhases: track.phases.length,
    completedItems,
    totalItems,
    percent,
    totalHours,
    estimatedWeeks: estimateCompletionWeeks(track.phases, hoursPerWeek),
  };
}

export interface NextStepRecommendation {
  phase: RoadmapPhase;
  kind: 'milestone' | 'project' | 'complete';
  label: string;
}

export function getNextRecommendedItem(
  track: RoadmapTrack,
  completedMilestones: string[],
  completedProjects: string[],
): NextStepRecommendation {
  const milestoneSet = new Set(completedMilestones);
  const projectSet = new Set(completedProjects);

  for (const phase of track.phases) {
    const nextMilestone = phase.milestones.find((m) => !milestoneSet.has(m.id));
    if (nextMilestone) {
      return {
        phase,
        kind: 'milestone',
        label: nextMilestone.label,
      };
    }
    if (!projectSet.has(phase.project.id)) {
      return {
        phase,
        kind: 'project',
        label: `Build: ${phase.project.title}`,
      };
    }
  }

  const lastPhase = track.phases[track.phases.length - 1];
  return {
    phase: lastPhase,
    kind: 'complete',
    label: 'All phases completed — ready for crossover projects.',
  };
}

export function countStagePhases(track: RoadmapTrack): {
  foundationPhases: number;
  corePhases: number;
  nonNegotiablePhases: number;
  recommendedPhases: number;
} {
  let foundationPhases = 0;
  let corePhases = 0;
  let nonNegotiablePhases = 0;
  let recommendedPhases = 0;

  for (const phase of track.phases) {
    if (phase.stage === 'foundation') {
      foundationPhases += 1;
    } else {
      corePhases += 1;
    }
    if (phase.priority === 'non_negotiable') {
      nonNegotiablePhases += 1;
    } else {
      recommendedPhases += 1;
    }
  }

  return { foundationPhases, corePhases, nonNegotiablePhases, recommendedPhases };
}

export function filterResources(
  resources: FreeResource[],
  options: {
    track: 'all' | TrackId;
    format: 'all' | ResourceFormat;
    query: string;
    onlyBookmarked: boolean;
    onlyRequired?: boolean;
    bookmarkedIds: string[];
  },
): FreeResource[] {
  const trimmed = options.query.trim().toLowerCase();
  const bookmarkSet = new Set(options.bookmarkedIds);

  return resources.filter((res) => {
    if (options.track !== 'all' && res.trackId !== options.track) return false;
    if (options.format !== 'all' && res.format !== options.format) return false;
    if (options.onlyBookmarked && !bookmarkSet.has(res.id)) return false;
    if (options.onlyRequired && !res.required) return false;
    if (trimmed) {
      const haystack = `${res.title} ${res.provider} ${res.whyUseIt} ${res.phaseTitle}`.toLowerCase();
      if (!haystack.includes(trimmed)) return false;
    }
    return true;
  });
}

export function filterProjects(
  projects: HandsOnProject[],
  options: {
    track: 'all' | TrackId;
    status: 'all' | 'todo' | 'completed';
    completedProjectIds: string[];
  },
): HandsOnProject[] {
  const doneSet = new Set(options.completedProjectIds);

  return projects.filter((proj) => {
    if (options.track !== 'all' && proj.trackId !== options.track) return false;
    const isDone = doneSet.has(proj.id);
    if (options.status === 'todo' && isDone) return false;
    if (options.status === 'completed' && !isDone) return false;
    return true;
  });
}

export function formatPhaseStatusLabel(status: PhaseStatus): string {
  switch (status) {
    case 'completed':
      return 'Completed';
    case 'in_progress':
      return 'In progress';
    case 'not_started':
    default:
      return 'Not started';
  }
}

export function generateMarkdownExport(
  tracks: RoadmapTrack[],
  completedMilestones: string[],
  completedProjects: string[],
  notes: Record<string, string>,
  hoursPerWeek: number,
): string {
  const milestoneSet = new Set(completedMilestones);
  const projectSet = new Set(completedProjects);
  const lines: string[] = [
    '# Pathwork — Cybersecurity & AI/ML Learning Roadmaps',
    '',
    `Planned weekly study pace: ${hoursPerWeek} hours/week`,
    '',
  ];

  for (const track of tracks) {
    const summary = calculateTrackProgress(track, completedMilestones, completedProjects, hoursPerWeek);
    const stages = countStagePhases(track);
    lines.push(`## ${track.name} Track`);
    lines.push(
      `Structure: ${stages.foundationPhases} built-in foundation steps + ${stages.corePhases} core steps (${stages.nonNegotiablePhases} non-negotiable)`,
    );
    lines.push(
      `Progress: ${summary.completedItems}/${summary.totalItems} items (${summary.percent}%) · Est. ${summary.estimatedWeeks} weeks at ${hoursPerWeek} hrs/week`,
    );
    lines.push('');

    for (const phase of track.phases) {
      const phaseSummary = calculatePhaseProgress(phase, completedMilestones, completedProjects);
      const stageLabel = phase.stage === 'foundation' ? 'Foundation' : 'Core';
      const priorityLabel = phase.priority === 'non_negotiable' ? 'Non-negotiable' : 'Recommended';
      lines.push(
        `### Step ${phase.number}: ${phase.title} (${stageLabel} · ${priorityLabel} · ${formatPhaseStatusLabel(phaseSummary.status)}, ~${phase.baseHours} hrs)`,
      );
      lines.push(`Prerequisite: ${phase.prerequisite}`);
      lines.push(`Why this comes here: ${phase.whyThisOrder}`);
      lines.push('');
      lines.push('Non-negotiable to learn:');
      for (const item of phase.nonNegotiables) {
        lines.push(`- ${item}`);
      }
      lines.push('');
      lines.push('How this builds your skills:');
      for (const outcome of phase.skillMap) {
        lines.push(`- **${outcome.skill}**: ${outcome.howItHelps}`);
      }
      lines.push('');
      lines.push('Milestones:');
      for (const m of phase.milestones) {
        const mark = milestoneSet.has(m.id) ? 'x' : ' ';
        lines.push(`- [${mark}] ${m.label}`);
      }
      lines.push('');
      lines.push('Free Resources:');
      for (const r of phase.resources) {
        const reqTag = r.required ? 'Required' : 'Optional';
        lines.push(`- [${reqTag}] [${r.title}](${r.url}) — ${r.provider} (${r.format}, ${r.costNote})`);
      }
      if (phase.youtubeVideos.length > 0) {
        lines.push('');
        lines.push('YouTube Videos:');
        for (const v of phase.youtubeVideos) {
          lines.push(`- [${v.title}](${v.url}) — ${v.channel} (${v.durationNote})`);
        }
      }
      lines.push('');
      const pMark = projectSet.has(phase.project.id) ? 'x' : ' ';
      lines.push(`Hands-On Project:`);
      lines.push(`- [${pMark}] **${phase.project.title}** (~${phase.project.estimatedHours} hrs) — ${phase.project.deliverable}`);
      const phaseNote = notes[phase.id]?.trim();
      if (phaseNote) {
        lines.push('');
        lines.push(`Personal Notes: ${phaseNote}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n').trim() + '\n';
}
