import { Calendar, MapPin } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  STATUS_META,
  formatDate,
  formatPackage,
} from '../constants/application';

const KanbanBoard = ({ applications, onSelect, onStatusChange }) => {
  return (
    <div className="-mx-2 flex gap-3 overflow-x-auto px-2 pb-4">
      {APPLICATION_STATUSES.map((status) => {
        const meta = STATUS_META[status];
        const items = applications.filter((app) => app.status === status);

        return (
          <div
            key={status}
            className="flex w-72 shrink-0 flex-col rounded-xl border border-slate-200 bg-slate-100/70"
          >
            <div className="flex items-center justify-between border-b border-slate-200/80 px-3.5 py-3">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                <h3 className="text-xs font-semibold text-slate-800">{status}</h3>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                {items.length}
              </span>
            </div>

            <div className="flex-1 space-y-2.5 p-2.5">
              {items.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-300/80 py-6 text-center text-xs text-slate-400">
                  No applications
                </p>
              ) : (
                items.map((app) => (
                  <div
                    key={app.id || app._id}
                    onClick={() => onSelect(app)}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs transition hover:border-blue-300 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {app.company}
                      </p>
                      {app.packageLpa !== null && app.packageLpa !== undefined && (
                        <span className="shrink-0 text-[11px] font-medium text-emerald-700 tabular-nums">
                          {formatPackage(app.packageLpa)}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{app.role}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="h-3 w-3" />
                        {formatDate(app.applicationDate)}
                      </span>
                      {(app.location || app.workMode) && (
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{app.location || app.workMode}</span>
                        </span>
                      )}
                    </div>

                    <div
                      className="mt-3 border-t border-slate-100 pt-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={app.status}
                        onChange={(e) => onStatusChange(app, e.target.value)}
                        aria-label={`Change status for ${app.company}`}
                        className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 outline-none focus:border-blue-400 focus:bg-white"
                      >
                        {APPLICATION_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KanbanBoard;
