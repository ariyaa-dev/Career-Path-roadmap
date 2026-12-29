import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  PlayCircle,
} from 'lucide-react';
import { RoadmapTrack } from '../types';
import {
  calculatePhaseProgress,
  calculateTrackProgress,
  countStagePhases,
  formatPhaseStatusLabel,
  getNextRecommendedItem,
} from '../utils/roadmapMath';
import { SafeImage } from './SafeImage';

interface TrackRoadmapViewProps {
  track: RoadmapTrack;
  activePhaseId: string;
  onSelectPhase: (phaseId: string) => void;
  completedMilestones: string[];
  completedProjects: string[];
  bookmarkedResources: string[];
  notes: Record<string, string>;
  hoursPerWeek: number;
  onChangeHoursPerWeek: (hours: number) => void;
  onToggleMilestone: (milestoneId: string) => void;
  onToggleProject: (projectId: string) => void;
  onToggleBookmark: (resourceId: string) => void;
  onUpdateNote: (phaseId: string, text: string) => void;
}

const PACE_OPTIONS = [5, 8, 10, 15];

export function TrackRoadmapView({
  track,
  activePhaseId,
  onSelectPhase,
  completedMilestones,
  completedProjects,
  bookmarkedResources,
  notes,
  hoursPerWeek,
  onChangeHoursPerWeek,
  onToggleMilestone,
  onToggleProject,
  onToggleBookmark,
  onUpdateNote,
}: TrackRoadmapViewProps) {
  const isCyber = track.id === 'cybersecurity';
  const accentText = isCyber ? 'text-teal-800' : 'text-blue-800';
  const accentBar = isCyber ? 'bg-teal-700' : 'bg-blue-700';
  const accentBgSoft = isCyber ? 'bg-teal-50/70' : 'bg-blue-50/70';
  const accentBorderActive = isCyber ? 'border-teal-700' : 'border-blue-700';
  const accentCheckbox = isCyber
    ? 'accent-teal-800 focus-visible:ring-teal-800'
    : 'accent-blue-800 focus-visible:ring-blue-800';
  const accentBtn = isCyber
    ? 'bg-teal-800 text-white hover:bg-teal-900 focus-visible:ring-teal-800'
    : 'bg-blue-800 text-white hover:bg-blue-900 focus-visible:ring-blue-800';
  const accentTone = isCyber ? 'teal' : 'cobalt';

  const trackSummary = calculateTrackProgress(
    track,
    completedMilestones,
    completedProjects,
    hoursPerWeek,
  );
  const stageCounts = countStagePhases(track);
  const nextStep = getNextRecommendedItem(track, completedMilestones, completedProjects);

  const activeIndex = Math.max(
    0,
    track.phases.findIndex((p) => p.id === activePhaseId),
  );
  const activePhase = track.phases[activeIndex] ?? track.phases[0];
  const activeProgress = calculatePhaseProgress(
    activePhase,
    completedMilestones,
    completedProjects,
  );

  const prevPhase = activeIndex > 0 ? track.phases[activeIndex - 1] : null;
  const nextPhase =
    activeIndex < track.phases.length - 1 ? track.phases[activeIndex + 1] : null;

  const milestoneSet = new Set(completedMilestones);
  const bookmarkSet = new Set(bookmarkedResources);
  const requiredResourceCount = activePhase.resources.filter((r) => r.required).length;

  const activeStageLabel =
    activePhase.stage === 'foundation' ? 'Built-in Foundation' : 'Core Track';
  const activePriorityLabel =
    activePhase.priority === 'non_negotiable' ? 'Non-negotiable' : 'Recommended';

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className={`text-xs font-medium ${accentText}`}>
              Dedicated Roadmap · {stageCounts.foundationPhases} Built-in Foundations +{' '}
              {stageCounts.corePhases} Core Steps
            </p>
            <h1 className="text-balance mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {track.name} Roadmap
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {track.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
              <div className="min-w-[200px] max-w-sm flex-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-700">
                    Overall ·{' '}
                    <span className="font-mono tabular-nums">
                      {trackSummary.completedItems}/{trackSummary.totalItems}
                    </span>{' '}
                    items
                  </span>
                  <span className={`font-mono tabular-nums ${accentText}`}>
                    {trackSummary.percent}%
                  </span>
                </div>
                <div
                  className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-valuenow={trackSummary.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${track.name} track progress`}
                >
                  <div
                    className={`h-full transition-all duration-200 ${accentBar}`}
                    style={{ width: `${trackSummary.percent}%` }}
                  />
                </div>
              </div>

              <div className="text-xs text-slate-600">
                <span className="font-mono font-medium text-slate-900 tabular-nums">
                  ~{trackSummary.totalHours} hrs
                </span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  ~{trackSummary.estimatedWeeks} weeks
                </span>
                <span> at </span>
                <span className="font-mono tabular-nums">{hoursPerWeek}h/wk</span>
              </div>

              {nextStep.kind !== 'complete' && nextStep.phase.id !== activePhase.id && (
                <button
                  type="button"
                  onClick={() => onSelectPhase(nextStep.phase.id)}
                  className={`shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${accentBtn}`}
                >
                  Jump to Step {nextStep.phase.number}
                </button>
              )}
            </div>
          </div>

          <div className="hidden lg:col-span-4 lg:block">
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <SafeImage
                src={track.heroImage}
                alt={track.heroAlt}
                fallbackTitle={track.name}
                accentTone={accentTone}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        <aside
          aria-label={`${track.name} sequential steps`}
          className="lg:sticky lg:top-24 lg:col-span-4"
        >
          <div className="flex items-center justify-between pb-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Step-by-Step Sequence
            </h2>
            <div
              role="group"
              aria-label="Study pace hours per week"
              className="flex items-center gap-0.5 rounded-md bg-slate-200/70 p-0.5"
            >
              {PACE_OPTIONS.map((hrs) => {
                const active = hoursPerWeek === hrs;
                return (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => onChangeHoursPerWeek(hrs)}
                    aria-pressed={active}
                    className={`shrink-0 whitespace-nowrap rounded px-2 py-1 font-mono text-[11px] font-medium tabular-nums transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {hrs}h
                  </button>
                );
              })}
            </div>
          </div>

          <ol className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {track.phases.map((phase, idx) => {
              const pProgress = calculatePhaseProgress(
                phase,
                completedMilestones,
                completedProjects,
              );
              const isSelected = phase.id === activePhase.id;
              const statusLabel = formatPhaseStatusLabel(pProgress.status);
              const estPhaseWeeks = Math.max(
                1,
                Math.ceil(phase.baseHours / Math.max(1, hoursPerWeek)),
              );
              const prevStage = idx > 0 ? track.phases[idx - 1].stage : null;
              const showStageHeader = prevStage !== phase.stage;

              return (
                <li key={phase.id}>
                  {showStageHeader && (
                    <div className="border-b border-slate-100 bg-slate-50 px-4 py-2 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      {phase.stage === 'foundation'
                        ? `Built-in Foundations (Steps 01–0${stageCounts.foundationPhases})`
                        : `Core ${track.shortName} (Steps 0${stageCounts.foundationPhases + 1}–0${track.phases.length})`}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectPhase(phase.id)}
                    aria-current={isSelected ? 'step' : undefined}
                    className={`flex w-full items-start gap-3.5 px-4 py-3.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-900 ${
                      isSelected ? accentBgSoft : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-medium tabular-nums ${
                        pProgress.status === 'completed'
                          ? `${accentBorderActive} ${accentBar} text-white`
                          : isSelected
                            ? `${accentBorderActive} bg-white ${accentText}`
                            : 'border-slate-300 bg-white text-slate-600'
                      }`}
                    >
                      {String(phase.number).padStart(2, '0')}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold leading-snug text-slate-900">
                        {phase.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          {pProgress.status === 'completed' ? (
                            <CheckCircle2
                              className={`h-3.5 w-3.5 ${accentText}`}
                              aria-hidden="true"
                            />
                          ) : pProgress.status === 'in_progress' ? (
                            <Clock className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          )}
                          <span
                            className={
                              pProgress.status === 'completed'
                                ? `font-medium ${accentText}`
                                : pProgress.status === 'in_progress'
                                  ? 'font-medium text-amber-800'
                                  : ''
                            }
                          >
                            {statusLabel}
                          </span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {pProgress.completedItems}/{pProgress.totalItems}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">~{estPhaseWeeks}w</span>
                      </div>
                      <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                        {phase.priority === 'non_negotiable'
                          ? 'Non-negotiable'
                          : 'Recommended'}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            First step: {track.bestFirstStep}
          </p>
        </aside>

        <article className="rounded-xl border border-slate-200 bg-white lg:col-span-8">
          <div className="border-b border-slate-200 p-6 sm:p-8">
            <p className="text-xs font-medium text-slate-500">
              <span className={`font-mono ${accentText}`}>
                Step {String(activePhase.number).padStart(2, '0')} of{' '}
                {String(track.phases.length).padStart(2, '0')}
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{activeStageLabel}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span
                className={
                  activePhase.priority === 'non_negotiable'
                    ? 'font-semibold text-slate-900'
                    : 'text-slate-600'
                }
              >
                {activePriorityLabel}
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">~{activePhase.baseHours} hrs</span>
            </p>

            <h2 className="text-balance mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {activePhase.title}
            </h2>
            <p className="mt-2 text-base leading-relaxed text-slate-600">
              {activePhase.subtitle}
            </p>

            <div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-slate-900">Prerequisite</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {activePhase.prerequisite}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Why do this step here
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {activePhase.whyThisOrder}
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-xs font-semibold text-slate-900">
                Non-negotiable to learn before moving on
              </h3>
              <ul className="mt-3 space-y-2">
                {activePhase.nonNegotiables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                  >
                    <Check
                      className={`mt-1 h-3.5 w-3.5 shrink-0 ${accentText}`}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-xs font-semibold text-slate-900">
                How this builds your skills
              </h3>
              <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {activePhase.skillMap.map((outcome) => (
                  <div key={outcome.skill}>
                    <dt className="text-sm font-medium text-slate-900">
                      {outcome.skill}
                    </dt>
                    <dd className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {outcome.howItHelps}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <section className="border-b border-slate-200 p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Beginner Milestones
              </h3>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {activeProgress.completedMilestones}/{activeProgress.totalMilestones} completed
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Check off each milestone when you can explain or perform it comfortably without notes.
            </p>

            <ul className="mt-5 divide-y divide-slate-100">
              {activePhase.milestones.map((milestone) => {
                const checked = milestoneSet.has(milestone.id);
                return (
                  <li key={milestone.id} className="py-3.5 first:pt-0 last:pb-0">
                    <label className="flex cursor-pointer items-start gap-3.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleMilestone(milestone.id)}
                        className={`mt-1 h-4 w-4 shrink-0 rounded border-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${accentCheckbox}`}
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-sm font-medium leading-snug transition-colors ${
                            checked ? 'text-slate-500 line-through' : 'text-slate-900'
                          }`}
                        >
                          {milestone.label}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                          Outcome: {milestone.outcome}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="border-b border-slate-200 p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Free Resources
              </h3>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {requiredResourceCount} required · {activePhase.resources.length} total
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Complete the required resources first; treat optional links as extra depth or alternate explanations.
            </p>

            <ul className="mt-5 divide-y divide-slate-100">
              {activePhase.resources.map((resource) => {
                const isBookmarked = bookmarkSet.has(resource.id);
                return (
                  <li
                    key={resource.id}
                    className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                        <span
                          className={
                            resource.required
                              ? `font-semibold ${accentText}`
                              : 'font-medium text-slate-500'
                          }
                        >
                          {resource.required ? 'Required' : 'Optional'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700">
                          {resource.provider}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{resource.format}</span>
                        <span aria-hidden="true">·</span>
                        <span>{resource.costNote}</span>
                      </div>
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition-colors hover:decoration-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                      >
                        {resource.title}
                        <ExternalLink
                          className="h-3.5 w-3.5 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                      </a>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {resource.whyUseIt}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(resource.id)}
                      aria-label={
                        isBookmarked
                          ? `Remove bookmark for ${resource.title}`
                          : `Bookmark ${resource.title}`
                      }
                      aria-pressed={isBookmarked}
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                        isBookmarked
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={isBookmarked ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="border-b border-slate-200 p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Watch on YouTube
              </h3>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {activePhase.youtubeVideos.length} linked videos
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Free videos and official channel playlists tied directly to Step{' '}
              {activePhase.number}.
            </p>

            <ul className="mt-5 divide-y divide-slate-100">
              {activePhase.youtubeVideos.map((video) => (
                <li
                  key={video.id}
                  className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0"
                >
                  <PlayCircle
                    className={`mt-0.5 h-5 w-5 shrink-0 ${accentText}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{video.channel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{video.durationNote}</span>
                    </div>
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition-colors hover:decoration-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                    >
                      {video.title}
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                    </a>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {video.whyWatch}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className={`border-b border-slate-200 p-6 sm:p-8 ${accentBgSoft}`}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-xl">
                <p className="text-xs font-medium text-slate-500">
                  <span className={`font-semibold ${accentText}`}>Hands-On Project</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{activePhase.project.difficulty}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    ~{activePhase.project.estimatedHours} hrs
                  </span>
                </p>
                <h3 className="mt-1.5 font-display text-xl font-semibold text-slate-900">
                  {activePhase.project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {activePhase.project.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleProject(activePhase.project.id)}
                aria-pressed={activeProgress.projectDone}
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                  activeProgress.projectDone
                    ? accentBtn
                    : 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 focus-visible:ring-slate-900'
                }`}
              >
                {activeProgress.projectDone ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Project Completed
                  </>
                ) : (
                  <>
                    <Circle className="h-4 w-4" aria-hidden="true" />
                    Mark Project Done
                  </>
                )}
              </button>
            </div>

            <div className="mt-6 grid gap-6 border-t border-slate-200/80 pt-5 sm:grid-cols-12">
              <div className="space-y-4 sm:col-span-5">
                <div>
                  <p className="text-xs font-semibold text-slate-900">Deliverable</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {activePhase.project.deliverable}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Free Tools Needed</p>
                  <p className="mt-1 text-sm text-slate-700">
                    {activePhase.project.tools.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="sm:col-span-7">
                <p className="text-xs font-semibold text-slate-900">Build Steps</p>
                <ol className="mt-2 space-y-2.5">
                  {activePhase.project.steps.map((step, i) => (
                    <li
                      key={step}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                    >
                      <span className="mt-0.5 font-mono text-xs font-medium text-slate-500 tabular-nums">
                        {i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          <section className="border-b border-slate-200 p-6 sm:p-8">
            <label
              htmlFor={`notes-${activePhase.id}`}
              className="block font-display text-base font-semibold text-slate-900"
            >
              Personal Study Notes
            </label>
            <p className="mt-1 text-xs text-slate-500">
              Saved automatically in your browser. Jot down links, commands, questions, or project ideas for Step {activePhase.number}.
            </p>
            <textarea
              id={`notes-${activePhase.id}`}
              rows={3}
              value={notes[activePhase.id] ?? ''}
              onChange={(e) => onUpdateNote(activePhase.id, e.target.value)}
              placeholder={`Notes for ${activePhase.title}...`}
              className="mt-3 w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </section>

          <nav
            aria-label="Step pagination"
            className="flex items-center justify-between gap-4 px-6 py-4 sm:px-8"
          >
            {prevPhase ? (
              <button
                type="button"
                onClick={() => onSelectPhase(prevPhase.id)}
                className="inline-flex min-w-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  Step {prevPhase.number}: {prevPhase.title}
                </span>
              </button>
            ) : (
              <span />
            )}

            {nextPhase ? (
              <button
                type="button"
                onClick={() => onSelectPhase(nextPhase.id)}
                className="inline-flex min-w-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <span className="truncate">
                  Step {nextPhase.number}: {nextPhase.title}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <span className={`text-xs font-medium ${accentText}`}>Final step</span>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
