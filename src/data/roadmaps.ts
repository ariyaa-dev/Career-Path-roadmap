import { CrossoverTopic, FreeResource, HandsOnProject, RoadmapTrack } from '../types';
import { AIML_TRACK } from './aimlTrack';
import { CYBERSECURITY_TRACK } from './cybersecurityTrack';

export { AIML_TRACK, CYBERSECURITY_TRACK };

export const HERO_IMAGE_PATH = '/src/assets/images/hero_learning_desk_1798533518770.jpg';

export const ROADMAP_TRACKS: RoadmapTrack[] = [CYBERSECURITY_TRACK, AIML_TRACK];

export const CROSSOVER_TOPICS: CrossoverTopic[] = [
  {
    id: 'cross-1',
    title: 'Anomaly & Intrusion Detection',
    description:
      'Spot unusual logins, traffic spikes, or data exfiltration inside massive logs using ML instead of brittle static rules.',
    cyberAnchor: 'Cybersecurity Step 6 (Logs & SIEM)',
    aimlAnchor: 'AI/ML Step 6 (Classical ML)',
    starterProject: 'Build an Isolation Forest detector on synthetic SSH login logs.',
  },
  {
    id: 'cross-2',
    title: 'Phishing & Malware Classification',
    description:
      'Analyze suspicious URLs, email text, or file metadata automatically to help security teams triage alerts faster.',
    cyberAnchor: 'Cybersecurity Step 5 (Threat Basics)',
    aimlAnchor: 'AI/ML Step 6 (Text Classification)',
    starterProject: 'Compare URL-feature rules against a Logistic Regression phishing scorer.',
  },
  {
    id: 'cross-3',
    title: 'Securing AI Systems (AI Safety & Red Teaming)',
    description:
      'Defend LLM apps against prompt injection, data poisoning, model inversion, and unauthorized tool access.',
    cyberAnchor: 'Cybersecurity Step 7 (Web Security)',
    aimlAnchor: 'AI/ML Step 8 (LLMs & RAG)',
    starterProject: 'Test a local RAG app against indirect prompt injection and add input/output guardrails.',
  },
];

export function getAllResources(): FreeResource[] {
  return ROADMAP_TRACKS.flatMap((track) =>
    track.phases.flatMap((phase) =>
      phase.resources.map((res) => ({
        ...res,
        trackId: track.id,
        phaseNumber: phase.number,
        phaseTitle: phase.title,
      })),
    ),
  );
}

export function getAllProjects(): HandsOnProject[] {
  return ROADMAP_TRACKS.flatMap((track) =>
    track.phases.map((phase) => ({
      ...phase.project,
      trackId: track.id,
      phaseId: phase.id,
      phaseNumber: phase.number,
      phaseTitle: phase.title,
    })),
  );
}
