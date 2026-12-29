import { useState } from 'react';
import { Bookmark, ExternalLink, Search, X } from 'lucide-react';
import { FreeResource, ResourceFormat, TrackId } from '../types';
import { filterResources } from '../utils/roadmapMath';

interface ResourcesViewProps {
  resources: FreeResource[];
  bookmarkedResources: string[];
  onToggleBookmark: (resourceId: string) => void;
}

const FORMAT_OPTIONS: ('all' | ResourceFormat)[] = [
  'all',
  'Course',
  'Interactive Lab',
  'Video',
  'Documentation',
  'Book',
  'Platform',
];

export function ResourcesView({
  resources,
  bookmarkedResources,
  onToggleBookmark,
}: ResourcesViewProps) {
  const [trackFilter, setTrackFilter] = useState<'all' | TrackId>('all');
  const [formatFilter, setFormatFilter] = useState<'all' | ResourceFormat>('all');
  const [query, setQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [onlyRequired, setOnlyRequired] = useState(false);

  const bookmarkSet = new Set(bookmarkedResources);
  const requiredTotal = resources.filter((r) => r.required).length;
  const filtered = filterResources(resources, {
    track: trackFilter,
    format: formatFilter,
    query,
    onlyBookmarked,
    onlyRequired,
    bookmarkedIds: bookmarkedResources,
  });

  const hasFilters =
    trackFilter !== 'all' ||
    formatFilter !== 'all' ||
    query.trim() !== '' ||
    onlyBookmarked ||
    onlyRequired;

  const clearAll = () => {
    setTrackFilter('all');
    setFormatFilter('all');
    setQuery('');
    setOnlyBookmarked(false);
    setOnlyRequired(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">
          Verified Free Directory ·{' '}
          <span className="font-mono tabular-nums">{requiredTotal}</span> required ·{' '}
          <span className="font-mono tabular-nums">{resources.length}</span> total ·{' '}
          <span className="font-mono tabular-nums">{bookmarkedResources.length}</span> saved
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Free Resource Library
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Every course, interactive lab, book, and documentation hub across both separate roadmaps—filter by required items first to stay focused.
        </p>

        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-md">
            <label htmlFor="resource-search" className="sr-only">
              Search free resources
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="resource-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, provider, or topic..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Filter resources by track"
              className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1"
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

            <button
              type="button"
              onClick={() => setOnlyRequired((prev) => !prev)}
              aria-pressed={onlyRequired}
              className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                onlyRequired
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Required only
            </button>

            <button
              type="button"
              onClick={() => setOnlyBookmarked((prev) => !prev)}
              aria-pressed={onlyBookmarked}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                onlyBookmarked
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark
                className="h-3.5 w-3.5"
                fill={onlyBookmarked ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              Bookmarked
            </button>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter resources by format"
          className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2"
        >
          {FORMAT_OPTIONS.map((fmt) => {
            const active = formatFilter === fmt;
            return (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                aria-pressed={active}
                className={`shrink-0 whitespace-nowrap border-b-2 pb-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  active
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {fmt === 'all' ? 'All formats' : fmt}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="font-display text-lg font-semibold text-slate-900">
            No matching resources found
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {onlyBookmarked
              ? 'Bookmark any resource from a roadmap step or this library to save it here.'
              : 'Try broadening your search term or clearing the active filters.'}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {filtered.map((resource) => {
            const isCyber = resource.trackId === 'cybersecurity';
            const isBookmarked = bookmarkSet.has(resource.id);
            const accentText = isCyber ? 'text-teal-800' : 'text-blue-800';
            const trackLabel = isCyber ? 'Cybersecurity' : 'AI & ML';

            return (
              <li
                key={resource.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6"
              >
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                    <span className={`font-medium ${accentText}`}>{trackLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>Step {resource.phaseNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        resource.required
                          ? 'font-semibold text-slate-900'
                          : 'text-slate-500'
                      }
                    >
                      {resource.required ? 'Required' : 'Optional'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700">{resource.provider}</span>
                    <span aria-hidden="true">·</span>
                    <span>{resource.format}</span>
                    <span aria-hidden="true">·</span>
                    <span>{resource.costNote}</span>
                  </p>

                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 font-display text-lg font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition-colors hover:decoration-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                  >
                    {resource.title}
                    <ExternalLink
                      className="h-4 w-4 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                  </a>

                  <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
                    {resource.whyUseIt}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(resource.id)}
                    aria-pressed={isBookmarked}
                    aria-label={
                      isBookmarked
                        ? `Remove bookmark for ${resource.title}`
                        : `Bookmark ${resource.title}`
                    }
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      isBookmarked
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark
                      className="h-3.5 w-3.5"
                      fill={isBookmarked ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                    {isBookmarked ? 'Saved' : 'Save'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
