import { ArrowRight } from 'lucide-react';
import { CROSSOVER_TOPICS, HERO_IMAGE_PATH } from '../data/roadmaps';
import { RoadmapTrack, TrackId } from '../types';
import {
  calculateTrackProgress,
  countStagePhases,
  getNextRecommendedItem,
} from '../utils/roadmapMath';
import { SafeImage } from './SafeImage';

interface OverviewViewProps {
  tracks: RoadmapTrack[];
  completedMilestones: string[];
  completedProjects: string[];
  hoursPerWeek: number;
  onChangeHoursPerWeek: (hours: number) => void;
  onOpenTrack: (trackId: TrackId, phaseId?: string) => void;
}

const PACE_OPTIONS = [5, 8, 10, 15];

export function OverviewView({
  tracks,
  completedMilestones,
  completedProjects,
  hoursPerWeek,
  onChangeHoursPerWeek,
  onOpenTrack,
}: OverviewViewProps) {
  return (
    <div className="space-y-16 pb-20 pt-10 sm:pt-14">
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-slate-500">
              Beginner Roadmap · 2 Separate Tracks with Built-in Foundations
            </p>
            <h1 className="text-balance mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Two clear paths, built from step one
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Each roadmap embeds its own tailored CS courses, Git &amp; GitHub, terminal setup, HTTP, and SQL step by step—showing what to learn first, why it matters, what is non-negotiable, required free resources, and linked YouTube playlists.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenTrack('cybersecurity')}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-800 focus-visible:ring-offset-2"
              >
                Cybersecurity Track
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenTrack('aiml')}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2"
              >
                AI &amp; ML Track
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-xl border border-slate-200 bg-white">
              <SafeImage
                src={HERO_IMAGE_PATH}
                alt="Editorial drafting surface showing two parallel woven geometric ribbons representing Cybersecurity and AI/ML pathways"
                fallbackTitle="Cybersecurity & AI/ML Learning Pathways"
                accentTone="slate"
                className="aspect-video h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Choose your roadmap
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
              Two completely separate 8-step roadmaps—each starts from absolute zero with its own foundation sequence and tracks progress independently.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="whitespace-nowrap text-xs font-medium text-slate-500">
              Weekly pace
            </span>
            <div
              role="group"
              aria-label="Weekly study pace in hours"
              className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1"
            >
              {PACE_OPTIONS.map((hrs) => {
                const active = hoursPerWeek === hrs;
                return (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => onChangeHoursPerWeek(hrs)}
                    aria-pressed={active}
                    className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {hrs}h/wk
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {tracks.map((track) => {
            const summary = calculateTrackProgress(
              track,
              completedMilestones,
              completedProjects,
              hoursPerWeek,
            );
            const stages = countStagePhases(track);
            const nextStep = getNextRecommendedItem(
              track,
              completedMilestones,
              completedProjects,
            );
            const foundationHours = track.phases
              .filter((p) => p.stage === 'foundation')
              .reduce((acc, p) => acc + p.baseHours, 0);
            const isCyber = track.id === 'cybersecurity';
            const accentText = isCyber ? 'text-teal-800' : 'text-blue-800';
            const accentBar = isCyber ? 'bg-teal-700' : 'bg-blue-700';
            const buttonClass = isCyber
              ? 'bg-teal-800 text-white hover:bg-teal-900 focus-visible:ring-teal-800'
              : 'bg-blue-800 text-white hover:bg-blue-900 focus-visible:ring-blue-800';

            return (
              <article
                key={track.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-slate-200 bg-slate-50">
                  <SafeImage
                    src={track.heroImage}
                    alt={track.heroAlt}
                    fallbackTitle={`${track.name} Roadmap`}
                    accentTone={isCyber ? 'teal' : 'cobalt'}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-medium text-slate-500">
                    <span>
                      {stages.foundationPhases} foundation + {stages.corePhases} core steps
                    </span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">~{summary.totalHours} hrs</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">~{summary.estimatedWeeks} wks at {hoursPerWeek}h/wk</span>
                  </p>

                  <h3 className="mt-2 font-display text-2xl font-semibold text-slate-900">
                    {track.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {track.tagline}
                  </p>

                  <p className="mt-3 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">
                      {stages.nonNegotiablePhases} non-negotiable steps
                    </span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">~{foundationHours}h</span> in built-in foundations
                  </p>

                  <div className="mt-5 border-t border-slate-100 pt-5">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-slate-700">
                        Progress · <span className="font-mono tabular-nums">{summary.completedItems}/{summary.totalItems}</span> items
                      </span>
                      <span className={`font-mono tabular-nums ${accentText}`}>
                        {summary.percent}%
                      </span>
                    </div>
                    <div
                      className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-valuenow={summary.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${track.name} roadmap completion`}
                    >
                      <div
                        className={`h-full transition-all duration-200 ${accentBar}`}
                        style={{ width: `${summary.percent}%` }}
                      />
                    </div>
                    <p className="mt-3 text-xs text-slate-500">
                      {summary.completedProjects}/{summary.totalProjects} projects complete · {summary.completedPhases}/{summary.totalPhases} steps finished
                    </p>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="text-xs font-medium text-slate-500">
                      Next step · Step {nextStep.phase.number} ({nextStep.phase.stage === 'foundation' ? 'Foundation' : 'Core'})
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {nextStep.label}
                    </p>
                  </div>

                  <div className="mt-auto pt-6">
                    <button
                      type="button"
                      onClick={() => onOpenTrack(track.id, nextStep.phase.id)}
                      className={`inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${buttonClass}`}
                    >
                      {summary.completedItems > 0
                        ? `Continue ${track.shortName}`
                        : `Start ${track.shortName} Roadmap`}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-t border-slate-200 pt-12">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              How to follow either track without burning out
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Foundations are split and tailored to each field so you never waste time guessing what comes before what.
            </p>
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-3">
            <div>
              <p className="font-mono text-xs font-medium text-slate-500 tabular-nums">01</p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                Complete non-negotiables first
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Every step lists the exact non-negotiable skills and marks required free resources separately from optional extras so you know where to spend your energy.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-medium text-slate-500 tabular-nums">02</p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                Pair reading with YouTube + labs
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Watch the linked YouTube playlists for visual intuition, then immediately practice inside the required interactive lab or terminal exercise.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-medium text-slate-500 tabular-nums">03</p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                Build &amp; publish every step on GitHub
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Push your packet stories, SQL scripts, Python analyzers, and ML notebooks to your public learning repo—never commit passwords or API keys.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
              Where both fields connect later
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Once you finish the core steps in both separate tracks, you unlock some of the highest-impact crossover roles in tech.
            </p>
          </div>

          <div className="mt-8 grid gap-8 divide-y divide-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0">
            {CROSSOVER_TOPICS.map((topic, index) => (
              <div
                key={topic.id}
                className={
                  index === 0
                    ? 'pt-0 md:pr-6'
                    : index === CROSSOVER_TOPICS.length - 1
                      ? 'pt-6 md:pl-6 md:pt-0'
                      : 'pt-6 md:px-6 md:pt-0'
                }
              >
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {topic.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {topic.description}
                </p>
                <p className="mt-4 text-xs leading-relaxed text-slate-500">
                  <span className="font-medium text-teal-800">{topic.cyberAnchor}</span>
                  <span className="mx-1.5" aria-hidden="true">+</span>
                  <span className="font-medium text-blue-800">{topic.aimlAnchor}</span>
                </p>
                <p className="mt-2 text-xs text-slate-700">
                  Starter project: {topic.starterProject}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
