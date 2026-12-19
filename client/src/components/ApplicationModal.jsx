import { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  WORK_MODES,
  toInputDate,
  toInputDateTime,
} from '../constants/application';

const getInitialForm = (application) => {
  if (!application) {
    return {
      company: '',
      role: '',
      status: 'Applied',
      jobType: 'Full-time',
      workMode: 'Hybrid',
      location: '',
      packageLpa: '',
      applicationDate: toInputDate(new Date()),
      interviewDate: '',
      interviewRound: '',
      deadline: '',
      jobUrl: '',
      recruiterName: '',
      recruiterEmail: '',
      notes: '',
    };
  }

  return {
    company: application.company || '',
    role: application.role || '',
    status: application.status || 'Applied',
    jobType: application.jobType || 'Full-time',
    workMode: application.workMode || 'Hybrid',
    location: application.location || '',
    packageLpa:
      application.packageLpa !== null && application.packageLpa !== undefined
        ? String(application.packageLpa)
        : '',
    applicationDate: toInputDate(application.applicationDate),
    interviewDate: toInputDateTime(application.interviewDate),
    interviewRound: application.interviewRound || '',
    deadline: toInputDate(application.deadline),
    jobUrl: application.jobUrl || '',
    recruiterName: application.recruiterName || '',
    recruiterEmail: application.recruiterEmail || '',
    notes: application.notes || '',
  };
};

const ApplicationModal = ({ open, application, saving, onClose, onSubmit }) => {
  const [form, setForm] = useState(() => getInitialForm(application));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm(getInitialForm(application));
      setErrors({});
    }
  }, [open, application]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, saving, onClose]);

  if (!open) return null;

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.company.trim()) next.company = 'Company name is required';
    if (!form.role.trim()) next.role = 'Job role is required';
    if (!form.applicationDate) next.applicationDate = 'Application date is required';

    if (form.packageLpa !== '') {
      const pkg = Number(form.packageLpa);
      if (!Number.isFinite(pkg) || pkg < 0 || pkg > 1000) {
        next.packageLpa = 'Enter a valid number between 0 and 1000';
      }
    }

    if (form.jobUrl.trim() && !/^https?:\/\/\S+/i.test(form.jobUrl.trim())) {
      next.jobUrl = 'URL must start with http:// or https://';
    }

    if (
      form.recruiterEmail.trim() &&
      !/^\S+@\S+\.\S+$/.test(form.recruiterEmail.trim())
    ) {
      next.recruiterEmail = 'Enter a valid email address';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      company: form.company.trim(),
      role: form.role.trim(),
      status: form.status,
      jobType: form.jobType,
      workMode: form.workMode,
      location: form.location.trim(),
      packageLpa: form.packageLpa === '' ? null : Number(form.packageLpa),
      applicationDate: form.applicationDate,
      interviewDate: form.interviewDate ? new Date(form.interviewDate).toISOString() : null,
      interviewRound: form.interviewRound.trim(),
      deadline: form.deadline || null,
      jobUrl: form.jobUrl.trim(),
      recruiterName: form.recruiterName.trim(),
      recruiterEmail: form.recruiterEmail.trim(),
      notes: form.notes.trim(),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      if (err.errors?.length) {
        const mapped = {};
        for (const item of err.errors) {
          mapped[item.field] = item.message;
        }
        setErrors(mapped);
      }
    }
  };

  const inputClass = (field) =>
    `mt-1 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 ${
      errors[field]
        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-100'
        : 'border-slate-300 focus:border-blue-500 focus:ring-blue-100'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      onClick={() => !saving && onClose()}
    >
      <div
        className="animate-fade-in flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-modal-title"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 id="app-modal-title" className="text-base font-semibold text-slate-900">
              {application ? 'Edit Application' : 'Add Job Application'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Track company details, current stage, and upcoming schedules.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Company Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => setField('company', e.target.value)}
                placeholder="e.g., Frigga Cloud"
                className={inputClass('company')}
              />
              {errors.company && (
                <p className="mt-1 text-xs text-rose-600">{errors.company}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Job Role <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.role}
                onChange={(e) => setField('role', e.target.value)}
                placeholder="e.g., Software Developer Intern"
                className={inputClass('role')}
              />
              {errors.role && <p className="mt-1 text-xs text-rose-600">{errors.role}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Status</label>
              <select
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
                className={inputClass('status')}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Application Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={form.applicationDate}
                onChange={(e) => setField('applicationDate', e.target.value)}
                className={inputClass('applicationDate')}
              />
              {errors.applicationDate && (
                <p className="mt-1 text-xs text-rose-600">{errors.applicationDate}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Job Type</label>
              <select
                value={form.jobType}
                onChange={(e) => setField('jobType', e.target.value)}
                className={inputClass('jobType')}
              >
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Work Mode</label>
              <select
                value={form.workMode}
                onChange={(e) => setField('workMode', e.target.value)}
                className={inputClass('workMode')}
              >
                {WORK_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setField('location', e.target.value)}
                placeholder="e.g., Bengaluru / Remote"
                className={inputClass('location')}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                CTC / Package (LPA)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="1000"
                value={form.packageLpa}
                onChange={(e) => setField('packageLpa', e.target.value)}
                placeholder="e.g., 12.5"
                className={`${inputClass('packageLpa')} tabular-nums`}
              />
              {errors.packageLpa && (
                <p className="mt-1 text-xs text-rose-600">{errors.packageLpa}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Next Interview Date & Time
              </label>
              <input
                type="datetime-local"
                value={form.interviewDate}
                onChange={(e) => setField('interviewDate', e.target.value)}
                className={inputClass('interviewDate')}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Interview Round
              </label>
              <input
                type="text"
                value={form.interviewRound}
                onChange={(e) => setField('interviewRound', e.target.value)}
                placeholder="e.g., Technical Round 1"
                className={inputClass('interviewRound')}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Important Deadline
              </label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setField('deadline', e.target.value)}
                className={inputClass('deadline')}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Job Posting URL
              </label>
              <input
                type="url"
                value={form.jobUrl}
                onChange={(e) => setField('jobUrl', e.target.value)}
                placeholder="https://..."
                className={inputClass('jobUrl')}
              />
              {errors.jobUrl && (
                <p className="mt-1 text-xs text-rose-600">{errors.jobUrl}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Recruiter / Contact Name
              </label>
              <input
                type="text"
                value={form.recruiterName}
                onChange={(e) => setField('recruiterName', e.target.value)}
                placeholder="Optional"
                className={inputClass('recruiterName')}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Recruiter Email
              </label>
              <input
                type="email"
                value={form.recruiterEmail}
                onChange={(e) => setField('recruiterEmail', e.target.value)}
                placeholder="Optional"
                className={inputClass('recruiterEmail')}
              />
              {errors.recruiterEmail && (
                <p className="mt-1 text-xs text-rose-600">{errors.recruiterEmail}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">
                Preparation Notes
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setField('notes', e.target.value)}
                placeholder="Topics to revise, referral details, feedback from previous rounds..."
                className={inputClass('notes')}
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {application ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplicationModal;
