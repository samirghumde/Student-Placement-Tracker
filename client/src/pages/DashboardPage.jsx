import { useEffect, useState, useCallback } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  XCircle,
  CalendarClock,
  Plus,
  ArrowRight,
  Clock,
  AlertCircle,
  Loader2,
  Flag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { applicationService } from '../services/applicationService';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import StatusChart from '../components/StatusChart';
import EmptyState from '../components/EmptyState';
import {
  formatDate,
  getRelativeDayLabel,
  formatPackage,
} from '../constants/application';

const DashboardPage = () => {
  const { user } = useAuth();
  const { refreshKey, openCreateModal, openEditModal } = useOutletContext();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await applicationService.getStats();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, refreshKey]);

  const firstName = user?.name?.split(' ')[0] || 'Student';

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <p className="text-sm text-slate-500">Loading placement insights...</p>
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
          onClick={fetchStats}
          className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
        >
          Try again
        </button>
      </div>
    );
  }

  const hasApplications = stats && stats.total > 0;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here&apos;s an overview of your placement progress and upcoming schedule.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          New Application
        </button>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Applications"
          value={stats.total}
          subtitle={`${stats.active} active in pipeline`}
          icon={Briefcase}
          tone="blue"
        />
        <StatCard
          label="Selected Companies"
          value={stats.selected}
          subtitle={
            stats.total > 0
              ? `${stats.conversionRate}% offer conversion rate`
              : 'No offers recorded yet'
          }
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Rejected Applications"
          value={stats.rejected}
          subtitle={
            stats.rejected > 0
              ? 'Keep notes on feedback to improve'
              : 'Zero rejections so far'
          }
          icon={XCircle}
          tone="rose"
        />
        <StatCard
          label="Upcoming Interviews"
          value={stats.upcomingInterviewsCount}
          subtitle={
            stats.upcomingInterviews[0]
              ? `Next: ${stats.upcomingInterviews[0].company} (${getRelativeDayLabel(
                  stats.upcomingInterviews[0].interviewDate
                )})`
              : 'No interviews scheduled'
          }
          icon={CalendarClock}
          tone="amber"
        />
      </section>

      {!hasApplications ? (
        <EmptyState
          icon={Briefcase}
          title="Start tracking your placement journey"
          description="Add your first job or internship application to see status analytics, interview countdowns, and upcoming deadlines right here."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Add First Application
            </button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Application Breakdown
                  </h2>
                  <p className="text-xs text-slate-500">
                    Distribution of your applications across hiring stages
                  </p>
                </div>
                <Link
                  to="/applications"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <StatusChart statusCounts={stats.statusCounts} />
            </section>

            <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Upcoming Interviews
                  </h2>
                  <p className="text-xs text-slate-500">
                    Scheduled rounds requiring preparation
                  </p>
                </div>
                <Link
                  to="/interviews"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  Schedule
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {stats.upcomingInterviews.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-10 text-center">
                  <CalendarClock className="h-6 w-6 text-slate-400" />
                  <p className="mt-2 text-sm font-medium text-slate-700">
                    No upcoming interviews
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Add an interview date when editing an application.
                  </p>
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {stats.upcomingInterviews.slice(0, 4).map((app) => (
                    <li
                      key={app.id || app._id}
                      onClick={() => openEditModal(app)}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50/50 p-3 transition hover:border-amber-300 hover:bg-amber-50/30"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {app.company}
                          </p>
                          <p className="truncate text-xs text-slate-600">
                            {app.interviewRound || app.role}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                          {getRelativeDayLabel(app.interviewDate)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-amber-600" />
                        {formatDate(app.interviewDate, true)}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-slate-200 bg-white lg:col-span-8">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Recent Activity
                  </h2>
                  <p className="text-xs text-slate-500">Latest updated applications</p>
                </div>
                <Link
                  to="/applications"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  Manage all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      <th className="px-5 py-3">Company</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Package</th>
                      <th className="px-5 py-3 text-right">Applied</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.recentApplications.map((app) => (
                      <tr
                        key={app.id || app._id}
                        onClick={() => openEditModal(app)}
                        className="cursor-pointer transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-3.5 font-semibold text-slate-900">
                          {app.company}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">{app.role}</td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={app.status} compact />
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 tabular-nums">
                          {formatPackage(app.packageLpa)}
                        </td>
                        <td className="px-5 py-3.5 text-right text-xs text-slate-500 tabular-nums">
                          {formatDate(app.applicationDate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-4">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Upcoming Deadlines
                </h2>
                <p className="text-xs text-slate-500">
                  Assessments and submission cutoffs
                </p>
              </div>
              {stats.upcomingDeadlines.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-10 text-center">
                  <Flag className="h-5 w-5 text-slate-400" />
                  <p className="mt-2 text-xs font-medium text-slate-600">
                    No active deadlines
                  </p>
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {stats.upcomingDeadlines.map((app) => (
                    <li
                      key={app.id || app._id}
                      onClick={() => openEditModal(app)}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 transition hover:border-blue-200"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {app.company}
                        </p>
                        <p className="truncate text-xs text-slate-500">{app.role}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-xs font-semibold text-rose-700">
                          {getRelativeDayLabel(app.deadline)}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {formatDate(app.deadline)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
