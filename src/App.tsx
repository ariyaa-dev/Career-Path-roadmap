import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { OverviewView } from './components/OverviewView';
import { ProjectsView } from './components/ProjectsView';
import { ResourcesView } from './components/ResourcesView';
import { TrackRoadmapView } from './components/TrackRoadmapView';
import {
  getAllProjects,
  getAllResources,
  ROADMAP_TRACKS,
} from './data/roadmaps';
import { NavSection, PersistedProgress, TrackId } from './types';
import { generateMarkdownExport } from './utils/roadmapMath';

const STORAGE_KEY = 'pathwork_roadmap_progress_v1';

const DEFAULT_PROGRESS: PersistedProgress = {
  completedMilestones: [],
  completedProjects: [],
  bookmarkedResources: [],
  notes: {},
  hoursPerWeek: 10,
};

function loadProgress(): PersistedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    return {
      completedMilestones: Array.isArray(parsed.completedMilestones)
        ? parsed.completedMilestones
        : [],
      completedProjects: Array.isArray(parsed.completedProjects)
        ? parsed.completedProjects
        : [],
      bookmarkedResources: Array.isArray(parsed.bookmarkedResources)
        ? parsed.bookmarkedResources
        : [],
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      hoursPerWeek:
        typeof parsed.hoursPerWeek === 'number' && parsed.hoursPerWeek > 0
          ? parsed.hoursPerWeek
          : 10,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [selectedPhaseByTrack, setSelectedPhaseByTrack] = useState<Record<TrackId, string>>({
    cybersecurity: ROADMAP_TRACKS[0].phases[0].id,
    aiml: ROADMAP_TRACKS[1].phases[0].id,
  });
  const [progress, setProgress] = useState<PersistedProgress>(loadProgress);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const allResources = useMemo(() => getAllResources(), []);
  const allProjects = useMemo(() => getAllProjects(), []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  }, [progress]);

  useEffect(() => {
    if (!feedbackMessage) return;
    const timer = window.setTimeout(() => setFeedbackMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  const toggleId = (list: string[], id: string): string[] =>
    list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

  const handleToggleMilestone = (milestoneId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedMilestones: toggleId(prev.completedMilestones, milestoneId),
    }));
  };

  const handleToggleProject = (projectId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedProjects: toggleId(prev.completedProjects, projectId),
    }));
  };

  const handleToggleBookmark = (resourceId: string) => {
    setProgress((prev) => ({
      ...prev,
      bookmarkedResources: toggleId(prev.bookmarkedResources, resourceId),
    }));
  };

  const handleUpdateNote = (phaseId: string, text: string) => {
    setProgress((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [phaseId]: text,
      },
    }));
  };

  const handleChangeHoursPerWeek = (hours: number) => {
    setProgress((prev) => ({
      ...prev,
      hoursPerWeek: hours,
    }));
  };

  const handleOpenTrack = (trackId: TrackId, phaseId?: string) => {
    if (phaseId) {
      setSelectedPhaseByTrack((prev) => ({
        ...prev,
        [trackId]: phaseId,
      }));
    }
    setActiveSection(trackId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportPlan = () => {
    const markdown = generateMarkdownExport(
      ROADMAP_TRACKS,
      progress.completedMilestones,
      progress.completedProjects,
      progress.notes,
      progress.hoursPerWeek,
    );
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'pathwork-cyber-aiml-roadmap.md';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setFeedbackMessage('Exported your complete roadmap and progress as Markdown.');
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    setConfirmingReset(false);
    setFeedbackMessage('Progress cleared.');
  };

  const activeTrack =
    activeSection === 'cybersecurity'
      ? ROADMAP_TRACKS[0]
      : activeSection === 'aiml'
        ? ROADMAP_TRACKS[1]
        : null;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onExportPlan={handleExportPlan}
      />

      <main className="flex-1">
        {activeSection === 'overview' && (
          <OverviewView
            tracks={ROADMAP_TRACKS}
            completedMilestones={progress.completedMilestones}
            completedProjects={progress.completedProjects}
            hoursPerWeek={progress.hoursPerWeek}
            onChangeHoursPerWeek={handleChangeHoursPerWeek}
            onOpenTrack={handleOpenTrack}
          />
        )}

        {activeTrack && (
          <TrackRoadmapView
            track={activeTrack}
            activePhaseId={selectedPhaseByTrack[activeTrack.id]}
            onSelectPhase={(phaseId) =>
              setSelectedPhaseByTrack((prev) => ({
                ...prev,
                [activeTrack.id]: phaseId,
              }))
            }
            completedMilestones={progress.completedMilestones}
            completedProjects={progress.completedProjects}
            bookmarkedResources={progress.bookmarkedResources}
            notes={progress.notes}
            hoursPerWeek={progress.hoursPerWeek}
            onChangeHoursPerWeek={handleChangeHoursPerWeek}
            onToggleMilestone={handleToggleMilestone}
            onToggleProject={handleToggleProject}
            onToggleBookmark={handleToggleBookmark}
            onUpdateNote={handleUpdateNote}
          />
        )}

        {activeSection === 'projects' && (
          <ProjectsView
            projects={allProjects}
            completedProjects={progress.completedProjects}
            onToggleProject={handleToggleProject}
            onOpenPhase={handleOpenTrack}
          />
        )}

        {activeSection === 'resources' && (
          <ResourcesView
            resources={allResources}
            bookmarkedResources={progress.bookmarkedResources}
            onToggleBookmark={handleToggleBookmark}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            Pathwork · Progress is stored locally in your browser. All listed resources link to free tiers or open-access materials.
          </p>

          <div className="flex shrink-0 items-center gap-4">
            {confirmingReset ? (
              <div className="flex items-center gap-2">
                <span className="text-slate-700">Reset all progress?</span>
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="font-medium text-red-700 underline underline-offset-2 hover:text-red-900"
                >
                  Yes, reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="font-medium text-slate-600 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-slate-900 hover:decoration-slate-900"
              >
                Reset progress
              </button>
            )}
          </div>
        </div>
      </footer>

      {feedbackMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm"
        >
          {feedbackMessage}
        </div>
      )}
    </div>
  );
}
