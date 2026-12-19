import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CalendarClock,
  Clock,
  MapPin,
  Pencil,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { applicationService } from '../services/applicationService';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import { formatDate, getRelativeDayLabel } from '../constants/application';

const InterviewsPage = () => {
  const { refreshKey, openEditModal, openCreateModal } = useOutletContext();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadInterviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await applicationService.getAll({
        sortBy: 'interviewDate',
        sortOrder: 'asc',
        limit: 100,
      });
      setApplications(data.applications.filter((app) => Boolean(app.interviewDate)));
    } catch (err) {
      setError(err.message || 'Unable to load interview schedule.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInterviews();
  }, [loadInterviews, refreshKey]);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const upcoming = applications.filter(
    (app) =>
      new Date(app.interviewDate) >= startOfToday &&
      app.status !== 'Rejected' &&
      app.status !== 'Selected'
  );
  const past = applications
    .filter((app) => !upcoming.includes(app))
    .sort((a, b) => new Date(b.interviewDate) - new Date(a.interviewDate));

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <p className="text-sm text-slate-500">Loading interview schedule...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
        <AlertCircle className="mx-auto h-6 w-6 text-rose-600" />
        <p className="mt-2 text-sm font-medium text-rose-800">{error}</p>
        <button
          type="button"
          onClick={loadInterviews}
          className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Interviews
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Stay prepared for every assessment, technical discussion, and HR round.
        </p>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No interviews scheduled yet"
          description="Whenever you receive an interview invite, add the date and round name to an application so it shows up here."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Add Application
            </button>
          }
        />
      ) : (
        <>
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Upcoming
              </h2>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 tabular-nums">
                {upcoming.length}
              </span>
            </div>

            {upcoming.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                No upcoming active interviews right now.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {upcoming.map((app) => (
                  <article
                    key={app.id || app._id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition hover:border-amber-300 hover:shadow-xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-bold text-slate-900">
                            {app.company}
                          </h3>
                          <p className="truncate text-sm text-slate-600">{app.role}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                          {getRelativeDayLabel(app.interviewDate)}
                        </span>
                      </div>

                      <div className="mt-4 space-y-2 text-sm text-slate-700">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 shrink-0 text-amber-600" />
                          <span className="font-medium tabular-nums">
                            {formatDate(app.interviewDate, true)}
                          </span>
                        </div>
                        {app.interviewRound && (
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <CalendarClock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span>{app.interviewRound}</span>
                          </div>
                        )}
                        {(app.location || app.workMode) && (
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span>{app.location || app.workMode}</span>
                          </div>
                        )}
                      </div>

                      {app.notes && (
                        <p className="mt-3 line-clamp-2 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
                          {app.notes}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <StatusBadge status={app.status} compact />
                      <div className="flex items-center gap-1.5">
                        {app.jobUrl && (
                          <a
                            href={app.jobUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Link
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditModal(app)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Update
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {past.length > 0 && (
            <section className="space-y-3 pt-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                  Past / Completed
                </h2>
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700 tabular-nums">
                  {past.length}
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <ul className="divide-y divide-slate-100">
                  {past.map((app) => (
                    <li
                      key={app.id || app._id}
                      onClick={() => openEditModal(app)}
                      className="flex cursor-pointer flex-col justify-between gap-2 px-5 py-3.5 transition hover:bg-slate-50 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-slate-400" />
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {app.company} —{' '}
                            <span className="font-normal text-slate-600">
                              {app.role}
                            </span>
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {app.interviewRound ? `${app.interviewRound} · ` : ''}
                            {formatDate(app.interviewDate, true)}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={app.status} compact />
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default InterviewsPage;
