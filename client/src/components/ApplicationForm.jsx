import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  toDateInputValue,
} from '../utils/constants.js';
import LoadingSpinner from './LoadingSpinner.jsx';
import { getErrorMessage } from '../services/api.js';

const buildInitialState = (application) => ({
  company: application?.company || '',
  position: application?.position || '',
  location: application?.location || '',
  jobType: application?.jobType || 'Full-time',
  status: application?.status || 'Applied',
  appliedDate: toDateInputValue(application?.appliedDate),
  jobLink: application?.jobLink || '',
  notes: application?.notes || '',
});

const ApplicationForm = ({
  isOpen,
  initialData = null,
  onSubmit,
  onClose,
  submitting = false,
}) => {
  const [formData, setFormData] = useState(() => buildInitialState(initialData));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const isEditing = Boolean(initialData?._id);

  useEffect(() => {
    if (isOpen) {
      setFormData(buildInitialState(initialData));
      setErrors({});
      setServerError('');
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};

    if (!formData.company.trim()) {
      nextErrors.company = 'Company name is required.';
    }
    if (!formData.position.trim()) {
      nextErrors.position = 'Job position is required.';
    }
    if (!formData.location.trim()) {
      nextErrors.location = 'Location is required.';
    }
    if (!formData.appliedDate) {
      nextErrors.appliedDate = 'Applied date is required.';
    }
    if (formData.jobLink.trim()) {
      try {
        const parsed = new URL(formData.jobLink.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          nextErrors.jobLink = 'URL must start with http:// or https://';
        }
      } catch {
        nextErrors.jobLink = 'Please enter a valid URL starting with http:// or https://';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    try {
      await onSubmit({
        company: formData.company.trim(),
        position: formData.position.trim(),
        location: formData.location.trim(),
        jobType: formData.jobType,
        status: formData.status,
        appliedDate: formData.appliedDate,
        jobLink: formData.jobLink.trim(),
        notes: formData.notes.trim(),
      });
    } catch (error) {
      const apiErrors = error?.response?.data?.errors;
      if (apiErrors && typeof apiErrors === 'object') {
        setErrors(apiErrors);
      }
      setServerError(getErrorMessage(error, 'Unable to save application. Please try again.'));
    }
  };

  const inputClass = (fieldName) =>
    `w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 ${
      errors[fieldName] ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100' : 'border-slate-300'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-form-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 id="app-form-title" className="text-lg font-semibold text-slate-900">
              {isEditing ? 'Edit Application' : 'Add Job Application'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditing
                ? 'Update the details or status of your job application.'
                : 'Track a new job or internship opportunity.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close form"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
          {serverError ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {serverError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="company" className="mb-1.5 block text-sm font-medium text-slate-700">
                Company Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="company"
                name="company"
                type="text"
                value={formData.company}
                onChange={handleChange}
                placeholder="e.g., Frigga Cloud Labs"
                className={inputClass('company')}
              />
              {errors.company ? (
                <p className="mt-1 text-xs text-rose-600">{errors.company}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="position" className="mb-1.5 block text-sm font-medium text-slate-700">
                Job Position <span className="text-rose-500">*</span>
              </label>
              <input
                id="position"
                name="position"
                type="text"
                value={formData.position}
                onChange={handleChange}
                placeholder="e.g., Software Developer Intern"
                className={inputClass('position')}
              />
              {errors.position ? (
                <p className="mt-1 text-xs text-rose-600">{errors.position}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="location" className="mb-1.5 block text-sm font-medium text-slate-700">
                Location <span className="text-rose-500">*</span>
              </label>
              <input
                id="location"
                name="location"
                type="text"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g., Bengaluru / Remote"
                className={inputClass('location')}
              />
              {errors.location ? (
                <p className="mt-1 text-xs text-rose-600">{errors.location}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="jobType" className="mb-1.5 block text-sm font-medium text-slate-700">
                Job Type <span className="text-rose-500">*</span>
              </label>
              <select
                id="jobType"
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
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
              <label htmlFor="status" className="mb-1.5 block text-sm font-medium text-slate-700">
                Application Status <span className="text-rose-500">*</span>
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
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
              <label
                htmlFor="appliedDate"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Applied Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="appliedDate"
                name="appliedDate"
                type="date"
                value={formData.appliedDate}
                onChange={handleChange}
                className={inputClass('appliedDate')}
              />
              {errors.appliedDate ? (
                <p className="mt-1 text-xs text-rose-600">{errors.appliedDate}</p>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="jobLink" className="mb-1.5 block text-sm font-medium text-slate-700">
              Job Posting URL
            </label>
            <input
              id="jobLink"
              name="jobLink"
              type="url"
              value={formData.jobLink}
              onChange={handleChange}
              placeholder="https://company.com/careers/role"
              className={inputClass('jobLink')}
            />
            {errors.jobLink ? (
              <p className="mt-1 text-xs text-rose-600">{errors.jobLink}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-slate-700">
              Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={4}
              value={formData.notes}
              onChange={handleChange}
              placeholder="Referral details, interview rounds, salary range, or follow-up reminders..."
              className={`${inputClass('notes')} resize-y`}
            />
            {errors.notes ? <p className="mt-1 text-xs text-rose-600">{errors.notes}</p> : null}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? <LoadingSpinner size="sm" className="text-white" /> : null}
              {submitting
                ? isEditing
                  ? 'Saving...'
                  : 'Adding...'
                : isEditing
                  ? 'Save Changes'
                  : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplicationForm;
