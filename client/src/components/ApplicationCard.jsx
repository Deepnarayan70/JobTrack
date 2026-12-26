import {
  Briefcase,
  Calendar,
  ExternalLink,
  Eye,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react';
import { APPLICATION_STATUSES, formatDate } from '../utils/constants.js';
import StatusBadge from './StatusBadge.jsx';

const ApplicationCard = ({
  application,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
  updatingId,
}) => {
  const isUpdating = updatingId === application._id;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => onView(application)}
            className="block truncate text-left text-base font-semibold text-slate-900 hover:text-blue-600"
          >
            {application.position}
          </button>
          <p className="mt-0.5 truncate text-sm font-medium text-slate-600">
            {application.company}
          </p>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          {application.location}
        </span>
        <span className="inline-flex items-center gap-1">
          <Briefcase className="h-3.5 w-3.5 text-slate-400" />
          {application.jobType}
        </span>
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          {formatDate(application.appliedDate)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <select
          aria-label={`Change status for ${application.company}`}
          value={application.status}
          disabled={isUpdating}
          onChange={(e) => onStatusChange(application._id, e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-400 disabled:opacity-50"
        >
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1">
          {application.jobLink ? (
            <a
              href={application.jobLink}
              target="_blank"
              rel="noopener noreferrer"
              title="Open job posting"
              aria-label="Open job posting"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-blue-600"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => onView(application)}
            title="View details"
            aria-label="View details"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(application)}
            title="Edit application"
            aria-label="Edit application"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(application)}
            title="Delete application"
            aria-label="Delete application"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationCard;
