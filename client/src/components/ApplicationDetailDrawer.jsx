import { useEffect } from 'react';
import {
  X,
  Pencil,
  Trash2,
  MapPin,
  Briefcase,
  Calendar,
  Clock,
  ExternalLink,
  Mail,
  User,
  IndianRupee,
  History,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import {
  APPLICATION_STATUSES,
  formatDate,
  formatPackage,
  getRelativeDayLabel,
} from '../constants/application';

const ApplicationDetailDrawer = ({
  application,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  useEffect(() => {
    if (!application) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [application, onClose]);

  if (!application) return null;

  const history = [...(application.statusHistory || [])].reverse();

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        className="animate-slide-in-right flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div className="min-w-0 pr-3">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Application Details
            </p>
            <h2 className="mt-1 truncate text-lg font-bold text-slate-900">
              {application.company}
            </h2>
            <p className="truncate text-sm text-slate-600">{application.role}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Current Stage</span>
              <StatusBadge status={application.status} />
            </div>
            <label className="mt-3 block text-[11px] font-medium text-slate-500">
              Quick status update
            </label>
            <select
              value={application.status}
              onChange={(e) => onStatusChange(application, e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Applied Date
              </div>
              <p className="mt-1 font-medium text-slate-900 tabular-nums">
                {formatDate(application.applicationDate)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <IndianRupee className="h-3.5 w-3.5" />
                Package
              </div>
              <p className="mt-1 font-medium text-slate-900 tabular-nums">
                {formatPackage(application.packageLpa)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Briefcase className="h-3.5 w-3.5" />
                Type
              </div>
              <p className="mt-1 font-medium text-slate-900">
                {application.jobType || '—'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                Location
              </div>
              <p className="mt-1 truncate font-medium text-slate-900">
                {application.location || application.workMode || '—'}
              </p>
            </div>
          </div>

          {(application.interviewDate || application.deadline) && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Schedule & Deadlines
              </h3>
              {application.interviewDate && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-amber-900">
                      {application.interviewRound || 'Scheduled Interview'}
                    </p>
                    <p className="mt-0.5 text-xs text-amber-800 tabular-nums">
                      {formatDate(application.interviewDate, true)} (
                      {getRelativeDayLabel(application.interviewDate)})
                    </p>
                  </div>
                </div>
              )}
              {application.deadline && (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-slate-600">Important Deadline</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {formatDate(application.deadline)}
                  </span>
                </div>
              )}
            </div>
          )}

          {(application.recruiterName || application.recruiterEmail || application.jobUrl) && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Links & Contacts
              </h3>
              <div className="space-y-2 text-sm">
                {application.jobUrl && (
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-blue-600 transition hover:bg-blue-50"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" />
                    <span className="truncate font-medium">View Job Posting</span>
                  </a>
                )}
                {application.recruiterName && (
                  <div className="flex items-center gap-2 text-slate-700">
                    <User className="h-4 w-4 text-slate-400" />
                    <span>{application.recruiterName}</span>
                  </div>
                )}
                {application.recruiterEmail && (
                  <a
                    href={`mailto:${application.recruiterEmail}`}
                    className="flex items-center gap-2 text-slate-700 hover:text-blue-600"
                  >
                    <Mail className="h-4 w-4 text-slate-400" />
                    <span className="truncate">{application.recruiterEmail}</span>
                  </a>
                )}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Notes
            </h3>
            <p className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-sm leading-relaxed text-slate-700">
              {application.notes || 'No notes added yet.'}
            </p>
          </div>

          {history.length > 0 && (
            <div>
              <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <History className="h-3.5 w-3.5" />
                Status History
              </div>
              <ol className="relative ml-2 space-y-4 border-l border-slate-200 pl-4">
                {history.map((entry, idx) => (
                  <li key={`${entry.status}-${entry.changedAt}-${idx}`} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-blue-500" />
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={entry.status} compact />
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {formatDate(entry.changedAt)}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="mt-1 text-xs text-slate-600">{entry.note}</p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <button
            type="button"
            onClick={() => onDelete(application)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
          <button
            type="button"
            onClick={() => onEdit(application)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <Pencil className="h-4 w-4" />
            Edit Application
          </button>
        </div>
      </aside>
    </div>
  );
};

export default ApplicationDetailDrawer;
