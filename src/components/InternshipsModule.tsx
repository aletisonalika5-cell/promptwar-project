import { useState, type FormEvent } from 'react';
import { Briefcase, Info, MapPin, Plus, Search, Trash2 } from 'lucide-react';
import { SAMPLE_INTERNSHIPS } from '../data/seedData';
import type { ApplicationStatus, JobApplication, JobListing } from '../types/career';
import { filterJobListings, getApplicationCounts } from '../utils/careerLogic';

interface InternshipsModuleProps {
  applications: JobApplication[];
  onTrackListing: (job: JobListing, status?: ApplicationStatus) => void;
  onAddCustomApplication: (input: {
    role: string;
    company: string;
    location: string;
    type: 'Internship' | 'New Grad';
    status: ApplicationStatus;
    notes: string;
  }) => void;
  onUpdateStatus: (appId: string, status: ApplicationStatus) => void;
  onDeleteApplication: (appId: string) => void;
}

const STATUS_OPTIONS: ApplicationStatus[] = ['Saved', 'Applied', 'Interviewing', 'Offer', 'Archived'];

export function InternshipsModule({
  applications,
  onTrackListing,
  onAddCustomApplication,
  onUpdateStatus,
  onDeleteApplication,
}: InternshipsModuleProps) {
  const [query, setQuery] = useState('');
  const [jobType, setJobType] = useState<'all' | 'Internship' | 'New Grad'>('all');
  const [workMode, setWorkMode] = useState<'all' | 'Remote' | 'Hybrid' | 'On-Site'>('all');

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customRole, setCustomRole] = useState('');
  const [customCompany, setCustomCompany] = useState('');
  const [customLocation, setCustomLocation] = useState('');
  const [customType, setCustomType] = useState<'Internship' | 'New Grad'>('Internship');
  const [customStatus, setCustomStatus] = useState<ApplicationStatus>('Applied');
  const [customNotes, setCustomNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredJobs = filterJobListings(SAMPLE_INTERNSHIPS, query, jobType, workMode);
  const counts = getApplicationCounts(applications);

  const handleAddCustom = (e: FormEvent) => {
    e.preventDefault();
    if (!customRole.trim() || !customCompany.trim()) {
      setFormError('Role title and company name are required.');
      return;
    }
    setFormError(null);
    onAddCustomApplication({
      role: customRole.trim(),
      company: customCompany.trim(),
      location: customLocation.trim() || 'Remote',
      type: customType,
      status: customStatus,
      notes: customNotes.trim(),
    });
    setCustomRole('');
    setCustomCompany('');
    setCustomLocation('');
    setCustomNotes('');
    setShowCustomForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Internships & Job Tracker
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Explore sample role profiles by career track and track your real internship applications in one organized pipeline.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCustomForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{showCustomForm ? 'Close Form' : 'Log External Application'}</span>
        </button>
      </div>

      {/* Explicit Sample Notice */}
      <div className="flex items-start gap-3 rounded-xl bg-[#131D35] border border-amber-500/30 p-4 text-sm text-amber-100">
        <Info className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong>Sample Discovery Listings:</strong> The discovery catalog below contains clearly marked sample role profiles to help you understand internship expectations. Live external job feeds are not connected; use <strong>Log External Application</strong> to track real roles you apply to externally.
        </p>
      </div>

      {showCustomForm && (
        <form
          onSubmit={handleAddCustom}
          className="rounded-xl bg-[#0F172A] border border-violet-500/40 p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-semibold text-white">Log Your Application</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label htmlFor="app-role" className="block text-xs font-medium text-slate-300">
                Role Title
              </label>
              <input
                id="app-role"
                type="text"
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                placeholder="e.g., SWE Intern"
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="app-company" className="block text-xs font-medium text-slate-300">
                Company
              </label>
              <input
                id="app-company"
                type="text"
                value={customCompany}
                onChange={(e) => setCustomCompany(e.target.value)}
                placeholder="Company name"
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="app-location" className="block text-xs font-medium text-slate-300">
                Location
              </label>
              <input
                id="app-location"
                type="text"
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                placeholder="Remote / City"
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="app-status" className="block text-xs font-medium text-slate-300">
                Initial Status
              </label>
              <select
                id="app-status"
                value={customStatus}
                onChange={(e) => setCustomStatus(e.target.value as ApplicationStatus)}
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="app-type" className="block text-xs font-medium text-slate-300">
                Role Type
              </label>
              <select
                id="app-type"
                value={customType}
                onChange={(e) => setCustomType(e.target.value as 'Internship' | 'New Grad')}
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                <option value="Internship">Internship</option>
                <option value="New Grad">New Grad</option>
              </select>
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label htmlFor="app-notes" className="block text-xs font-medium text-slate-300">
                Notes / Referral / Deadline
              </label>
              <input
                id="app-notes"
                type="text"
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="e.g., Applied via campus portal; OA due Friday"
                className="w-full rounded-lg bg-[#080D1A] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {formError && <p role="alert" className="text-xs text-rose-300">{formError}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-violet-600 hover:bg-violet-500 px-4 py-2 text-xs font-medium text-white"
            >
              Add to Tracker
            </button>
          </div>
        </form>
      )}

      {/* Application Tracker Section */}
      <section className="rounded-xl bg-[#0F172A] border border-white/[0.08] overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-violet-300" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-white">Application Tracker</h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums text-slate-300">
            <span>Total: {counts.Total}</span>
            <span>Saved: {counts.Saved}</span>
            <span>Applied: {counts.Applied}</span>
            <span className="text-amber-300">Interviewing: {counts.Interviewing}</span>
            <span className="text-emerald-300">Offers: {counts.Offer}</span>
          </div>
        </div>

        {applications.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No applications tracked yet. Track a sample listing below or log an external application above.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.06] text-xs text-slate-400">
                  <th className="py-3 px-6 font-medium">Role & Company</th>
                  <th className="py-3 px-4 font-medium">Type & Location</th>
                  <th className="py-3 px-4 font-medium">Updated</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-6 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-6">
                      <p className="font-medium text-white">{app.role}</p>
                      <p className="text-xs text-slate-400">
                        {app.company}
                        {app.notes ? ` · ${app.notes}` : ''}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-300 whitespace-nowrap">
                      {app.type} · {app.location}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
                      {app.updatedAt}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        aria-label={`Application status for ${app.role}`}
                        value={app.status}
                        onChange={(e) => onUpdateStatus(app.id, e.target.value as ApplicationStatus)}
                        className="rounded-md bg-[#080D1A] border border-white/[0.12] px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-violet-500"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteApplication(app.id)}
                        aria-label={`Delete application ${app.role}`}
                        className="p-1.5 text-slate-400 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Sample Role Discovery */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-white">
            Sample Role Discovery Catalog
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0F172A] border border-white/[0.08]">
              {(['all', 'Internship', 'New Grad'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setJobType(t)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    jobType === t ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t === 'all' ? 'All Roles' : t}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0F172A] border border-white/[0.08]">
              {(['all', 'Remote', 'Hybrid', 'On-Site'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setWorkMode(m)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    workMode === m ? 'bg-white/[0.12] text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {m === 'all' ? 'Any Mode' : m}
                </button>
              ))}
            </div>

            <div className="relative">
              <label htmlFor="jobs-search" className="sr-only">
                Search sample roles
              </label>
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                id="jobs-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search role, track, skill..."
                className="rounded-lg bg-[#0F172A] border border-white/[0.09] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 w-52"
              />
            </div>
          </div>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-10 text-center space-y-3">
            <p className="text-base font-medium text-white">No sample roles match your filters</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setJobType('all');
                setWorkMode('all');
              }}
              className="rounded-lg bg-violet-600 hover:bg-violet-500 px-4 py-2 text-xs font-medium text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredJobs.map((job) => {
              const tracked = applications.find((a) => a.jobId === job.id);
              return (
                <article
                  key={job.id}
                  className="rounded-xl bg-[#0F172A] border border-white/[0.08] p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-amber-300 font-medium">{job.postedLabel}</span>
                      <span className="text-slate-400">
                        {job.type} · {job.workMode}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white">{job.role}</h3>
                    <p className="text-xs text-slate-400">
                      {job.company} · <MapPin className="inline h-3 w-3 mr-0.5" aria-hidden="true" />
                      {job.location} · {job.stipendOrSalary}
                    </p>
                    <p className="text-sm text-slate-300 leading-relaxed">{job.description}</p>
                    <p className="text-xs text-slate-400 pt-1">
                      Requirements: {job.requirements.join(' · ')}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
                    <span className="text-xs text-violet-300/90 truncate">{job.careerTrack}</span>
                    {tracked ? (
                      <span className="text-xs font-medium text-emerald-300 whitespace-nowrap">
                        Tracked ({tracked.status})
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onTrackListing(job, 'Saved')}
                        className="rounded-lg bg-white/[0.06] hover:bg-violet-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors whitespace-nowrap"
                      >
                        Track in Pipeline
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
