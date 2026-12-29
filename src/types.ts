export type TrackId = 'cybersecurity' | 'aiml';

export type NavSection = 'overview' | 'cybersecurity' | 'aiml' | 'projects' | 'resources';

export type ResourceFormat =
  | 'Course'
  | 'Interactive Lab'
  | 'Video'
  | 'Documentation'
  | 'Book'
  | 'Platform';

export type PhaseStatus = 'not_started' | 'in_progress' | 'completed';

export type PhaseStage = 'foundation' | 'core';

export type PriorityLevel = 'non_negotiable' | 'recommended';

export interface SkillOutcome {
  skill: string;
  howItHelps: string;
}

export interface YouTubeResource {
  id: string;
  title: string;
  channel: string;
  url: string;
  durationNote: string;
  whyWatch: string;
}

export interface MilestoneItem {
  id: string;
  label: string;
  outcome: string;
}

export interface FreeResource {
  id: string;
  title: string;
  provider: string;
  url: string;
  format: ResourceFormat;
  costNote: string;
  required: boolean;
  whyUseIt: string;
  trackId: TrackId;
  phaseNumber: number;
  phaseTitle: string;
}

export interface HandsOnProject {
  id: string;
  title: string;
  summary: string;
  deliverable: string;
  estimatedHours: number;
  difficulty: 'Beginner' | 'Early Intermediate' | 'Intermediate';
  tools: string[];
  steps: string[];
  trackId: TrackId;
  phaseId: string;
  phaseNumber: number;
  phaseTitle: string;
}

export interface RoadmapPhase {
  id: string;
  trackId: TrackId;
  number: number;
  stage: PhaseStage;
  priority: PriorityLevel;
  title: string;
  subtitle: string;
  baseHours: number;
  prerequisite: string;
  whyThisOrder: string;
  nonNegotiables: string[];
  skillMap: SkillOutcome[];
  skills: string[];
  milestones: MilestoneItem[];
  resources: Omit<FreeResource, 'trackId' | 'phaseNumber' | 'phaseTitle'>[];
  youtubeVideos: YouTubeResource[];
  project: Omit<HandsOnProject, 'trackId' | 'phaseId' | 'phaseNumber' | 'phaseTitle'>;
}

export interface RoadmapTrack {
  id: TrackId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  outcomeSummary: string;
  bestFirstStep: string;
  heroImage: string;
  heroAlt: string;
  phases: RoadmapPhase[];
}

export interface CrossoverTopic {
  id: string;
  title: string;
  description: string;
  cyberAnchor: string;
  aimlAnchor: string;
  starterProject: string;
}

export interface PersistedProgress {
  completedMilestones: string[];
  completedProjects: string[];
  bookmarkedResources: string[];
  notes: Record<string, string>;
  hoursPerWeek: number;
}
