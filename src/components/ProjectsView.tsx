import { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Circle } from 'lucide-react';
import { HandsOnProject, TrackId } from '../types';
import { filterProjects } from '../utils/roadmapMath';

interface ProjectsViewProps {
  projects: HandsOnProject[];
  completedProjects: string[];
  onToggleProject: (projectId: string) => void;
  onOpenPhase: (trackId: TrackId, phaseId: string) => void;
}

export function ProjectsView({
  projects,
  completedProjects,
  onToggleProject,
  onOpenPhase,
}: ProjectsViewProps) {
  const [trackFilter, setTrackFilter] = useState<'all' | TrackId>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'completed'>('all');
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);

  const doneSet = new Set(completedProjects);
  const filtered = filterProjects(projects, {
    track: trackFilter,
    status: statusFilter,
    completedProjectIds: completedProjects,
  });

  const totalCompleted = projects.filter((p) => doneSet.has(p.id)).length;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">
          Hands-On Portfolio ·{' '}
          <span className="font-mono tabular-nums">
            {totalCompleted}/{projects.length}
          </span>{' '}
          completed
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Beginner Projects
        </h1>
        <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Every step—from embedded foundations to core specialties—ends with one concrete project using completely free tools.
          </p>

          <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-nowrap">
            <div
              role="group"
              aria-label="Filter projects by track"
              className="flex shrink-0 items-center gap-1 rounded-lg bg-slate-200/70 p-1"
            >
              {([
                ['all', 'All'],
                ['cybersecurity', 'Cybersecurity'],
                ['aiml', 'AI & ML'],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTrackFilter(value)}
                  aria-pressed={trackFilter === value}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    trackFilter === value
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Filter projects by status"
              className="flex shrink-0 items-center gap-1 rounded-lg bg-slate-200/70 p-1"
            >
              {([
                ['all', 'All'],
                ['todo', 'To Build'],
                ['completed', 'Completed'],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStatusFilter(value)}
                  aria-pressed={statusFilter === value}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    statusFilter === value
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="font-display text-lg font-semibold text-slate-900">
            No projects match these filters
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Try switching tracks or resetting the completion filter to see all {projects.length} hands-on builds.
          </p>
          <button
            type="button"
            onClick={() => {
              setTrackFilter('all');
              setStatusFilter('all');
            }}
            className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-6 md:grid-cols-2">
          {filtered.map((project) => {
            const isCyber = project.trackId === 'cybersecurity';
            const isDone = doneSet.has(project.id);
            const isExpanded = expandedProjectId === project.id;
            const accentText = isCyber ? 'text-teal-800' : 'text-blue-800';
            const doneBtnClass = isCyber
              ? 'bg-teal-800 text-white hover:bg-teal-900 focus-visible:ring-teal-800'
              : 'bg-blue-800 text-white hover:bg-blue-900 focus-visible:ring-blue-800';
            const trackLabel = isCyber ? 'Cybersecurity' : 'AI & ML';

            return (
              <article
                key={project.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-6"
              >
                <p className="text-xs font-medium text-slate-500">
                  <span className={accentText}>{trackLabel}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>Step {project.phaseNumber}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{project.difficulty}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">~{project.estimatedHours} hrs</span>
                </p>

                <h2 className="mt-2 font-display text-xl font-semibold text-slate-900">
                  {project.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {project.summary}
                </p>

                <div className="mb-4 mt-4 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-900">Deliverable:</span>{' '}
                    {project.deliverable}
                  </p>
                  <p className="mt-2">
                    <span className="font-semibold text-slate-900">Free tools:</span>{' '}
                    {project.tools.join(' · ')}
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedProjectId(isExpanded ? null : project.id)
                    }
                    aria-expanded={isExpanded}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                  >
                    {isExpanded ? (
                      <>
                        Hide build steps
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        Show {project.steps.length} build steps
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>

                  {isExpanded && (
                    <ol className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-700">
                      {project.steps.map((step, i) => (
                        <li key={step} className="flex items-start gap-2">
                          <span className="font-mono font-medium text-slate-500 tabular-nums">
                            {i + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => onToggleProject(project.id)}
                    aria-pressed={isDone}
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                      isDone
                        ? doneBtnClass
                        : 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 focus-visible:ring-slate-900'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Completed
                      </>
                    ) : (
                      <>
                        <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                        Mark complete
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenPhase(project.trackId, project.phaseId)}
                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-slate-900 hover:decoration-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                  >
                    Open Step {project.phaseNumber}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
