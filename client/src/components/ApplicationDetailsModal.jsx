import { useEffect } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  MapPin,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { formatDate } from '../utils/constants.js';
import StatusBadge from './StatusBadge.jsx';

const ApplicationDetailsModal = ({ application, onClose, onEdit, onDelete }) => {
  useEffect(() => {
    if (!application) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [application, onClose]);

  if (!application) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-detail-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={application.status} />
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {application.jobType}
              </span>
            </div>
            <h2 id="app-detail-title" className="text-xl font-semibold text-slate-900">
              {application.position}
            </h2>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600">
              <Building2 className="h-4 w-4 text-slate-400" />
              {application.company}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Location</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
                <MapPin className="h-4 w-4 text-slate-400" />
                {application.location}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Applied Date
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
                <Calendar className="h-4 w-4 text-slate-400" />
                {formatDate(application.appliedDate)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Job Type</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
                <Briefcase className="h-4 w-4 text-slate-400" />
                {application.jobType}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Last Updated
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {formatDate(application.updatedAt || application.createdAt)}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Job Posting
            </h3>
            {application.jobLink ? (
              <a
                href={application.jobLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex max-w-full items-center gap-1.5 truncate text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                <span className="truncate">{application.jobLink}</span>
              </a>
            ) : (
              <p className="mt-1.5 text-sm text-slate-400">No job posting URL saved.</p>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Notes</h3>
            <div className="mt-1.5 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
              {application.notes ? application.notes : 'No notes added for this application yet.'}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/50 px-6 py-4">
          <button
            type="button"
            onClick={() => onDelete(application)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onEdit(application)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetailsModal;
