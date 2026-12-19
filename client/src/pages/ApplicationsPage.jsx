import { useEffect, useState, useCallback, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Search,
  Plus,
  LayoutList,
  Kanban,
  Pencil,
  Trash2,
  Eye,
  RotateCcw,
  Loader2,
  Briefcase,
  AlertCircle,
} from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { useToast } from '../context/ToastContext';
import {
  APPLICATION_STATUSES,
  STATUS_META,
  WORK_MODES,
  formatDate,
  formatPackage,
} from '../constants/application';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import ApplicationDetailDrawer from '../components/ApplicationDetailDrawer';
import KanbanBoard from '../components/KanbanBoard';

const ApplicationsPage = () => {
  const { refreshKey, triggerRefresh, openCreateModal, openEditModal } =
    useOutletContext();
  const { showToast } = useToast();

  const [applications, setApplications] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [workModeFilter, setWorkModeFilter] = useState('All');
  const [sortOption, setSortOption] = useState('applicationDate:desc');
  const [viewMode, setViewMode] = useState('list');

  const [selectedApp, setSelectedApp] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchGeneration = useRef(0);

  const fetchApplications = useCallback(async () => {
    const generation = ++fetchGeneration.current;
    setLoading(true);
    setError('');
    const [sortBy, sortOrder] = sortOption.split(':');
    try {
      const data = await applicationService.getAll({
        search: debouncedSearch,
        status: statusFilter,
        workMode: workModeFilter,
        sortBy,
        sortOrder,
        limit: 100,
      });
      if (generation !== fetchGeneration.current) return;
      setApplications(data.applications);
      setTotalCount(data.pagination.total);
    } catch (err) {
      if (generation !== fetchGeneration.current) return;
      setError(err.message || 'Unable to fetch applications.');
    } finally {
      if (generation === fetchGeneration.current) {
        setLoading(false);
      }
    }
  }, [debouncedSearch, statusFilter, workModeFilter, sortOption]);

  useEffect(() => {
    fetchApplications();
    return () => {
      fetchGeneration.current += 1;
    };
  }, [fetchApplications, refreshKey]);

  const handleStatusChange = async (app, newStatus) => {
    const id = app.id || app._id;
    try {
      const updated = await applicationService.updateStatus(id, newStatus);
      setApplications((prev) =>
        prev.map((item) => ((item.id || item._id) === id ? updated : item))
      );
      if (selectedApp && (selectedApp.id || selectedApp._id) === id) {
        setSelectedApp(updated);
      }
      showToast(`${app.company} moved to ${newStatus}`, 'success');
      triggerRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const id = deleteTarget.id || deleteTarget._id;
    try {
      await applicationService.remove(id);
      showToast(`Deleted ${deleteTarget.company} application`, 'success');
      setDeleteTarget(null);
      if (selectedApp && (selectedApp.id || selectedApp._id) === id) {
        setSelectedApp(null);
      }
      triggerRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to delete application', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters =
    Boolean(debouncedSearch) || statusFilter !== 'All' || workModeFilter !== 'All';

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setWorkModeFilter('All');
    setSortOption('applicationDate:desc');
  };

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Applications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            <span className="tabular-nums font-medium text-slate-700">{totalCount}</span>{' '}
            {totalCount === 1 ? 'record' : 'records'} matching your current filters.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'list'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'kanban'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              Pipeline
            </button>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Add Application
          </button>
        </div>
      </div>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by company, role, location, or notes..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={workModeFilter}
              onChange={(e) => setWorkModeFilter(e.target.value)}
              aria-label="Filter by work mode"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="All">All Modes</option>
              {WORK_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>

            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              aria-label="Sort applications"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="applicationDate:desc">Newest Applied</option>
              <option value="applicationDate:asc">Oldest Applied</option>
              <option value="interviewDate:asc">Interview Soonest</option>
              <option value="company:asc">Company (A–Z)</option>
              <option value="packageLpa:desc">Highest Package</option>
              <option value="updatedAt:desc">Recently Updated</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {['All', ...APPLICATION_STATUSES].map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </section>

      {loading ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <p className="text-sm text-slate-500">Loading applications...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
          <AlertCircle className="mx-auto h-6 w-6 text-rose-600" />
          <p className="mt-2 text-sm font-medium text-rose-800">{error}</p>
          <button
            type="button"
            onClick={fetchApplications}
            className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Retry
          </button>
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={hasActiveFilters ? 'No matching applications' : 'No applications yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search query or clearing your active status filters.'
              : 'Keep every internship and placement drive organized by adding your first application.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Add Application
              </button>
            )
          }
        />
      ) : viewMode === 'kanban' ? (
        <KanbanBoard
          applications={applications}
          onSelect={setSelectedApp}
          onStatusChange={handleStatusChange}
        />
      ) : (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Company & Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Type / Mode</th>
                  <th className="px-4 py-3">Package</th>
                  <th className="px-4 py-3">Applied</th>
                  <th className="px-4 py-3">Next Interview</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr
                    key={app.id || app._id}
                    className="group transition hover:bg-slate-50/80"
                  >
                    <td
                      className="cursor-pointer px-5 py-3.5"
                      onClick={() => setSelectedApp(app)}
                    >
                      <p className="font-semibold text-slate-900 group-hover:text-blue-700">
                        {app.company}
                      </p>
                      <p className="text-xs text-slate-500">{app.role}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app, e.target.value)}
                        aria-label={`Update status for ${app.company}`}
                        className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium outline-none transition focus:ring-2 focus:ring-blue-100 ${
                          STATUS_META[app.status]?.bg || 'bg-slate-50'
                        } ${STATUS_META[app.status]?.text || 'text-slate-700'} ${
                          STATUS_META[app.status]?.border || 'border-slate-200'
                        }`}
                      >
                        {APPLICATION_STATUSES.map((status) => (
                          <option
                            key={status}
                            value={status}
                            className="bg-white text-slate-900"
                          >
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-medium text-slate-800">{app.jobType}</p>
                      <p className="text-[11px] text-slate-500">
                        {app.location || app.workMode}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-700 tabular-nums">
                      {formatPackage(app.packageLpa)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDate(app.applicationDate)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {app.interviewDate ? formatDate(app.interviewDate, true) : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedApp(app)}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                          title="View details"
                          aria-label={`View ${app.company}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(app)}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
                          title="Edit"
                          aria-label={`Edit ${app.company}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(app)}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete"
                          aria-label={`Delete ${app.company}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ApplicationDetailDrawer
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onEdit={(app) => {
          setSelectedApp(null);
          openEditModal(app);
        }}
        onDelete={(app) => setDeleteTarget(app)}
        onStatusChange={handleStatusChange}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete application?"
        message={
          deleteTarget
            ? `This will permanently remove your ${deleteTarget.company} (${deleteTarget.role}) record and its status history.`
            : ''
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default ApplicationsPage;
