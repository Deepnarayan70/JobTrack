import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  ExternalLink,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import Layout from '../components/Layout.jsx';
import ApplicationCard from '../components/ApplicationCard.jsx';
import ApplicationForm from '../components/ApplicationForm.jsx';
import ApplicationDetailsModal from '../components/ApplicationDetailsModal.jsx';
import ConfirmationDialog from '../components/ConfirmationDialog.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Toast from '../components/Toast.jsx';
import {
  createApplication,
  deleteApplication,
  getApplications,
  updateApplication,
} from '../services/applicationService.js';
import { getErrorMessage } from '../services/api.js';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  STATUS_FILTER_OPTIONS,
  formatDate,
} from '../utils/constants.js';

const ApplicationsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get('status');
  const statusFilter = STATUS_FILTER_OPTIONS.includes(rawStatus) ? rawStatus : 'All';
  const debouncedSearch = (searchParams.get('search') || '').trim();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState(debouncedSearch);
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [viewingApp, setViewingApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const [toast, setToast] = useState(null);

  // Sync local search input when URL changes externally (e.g., clicking sidebar link)
  useEffect(() => {
    setSearchInput(debouncedSearch);
  }, [debouncedSearch]);

  // Debounce search input updates into URL query parameters
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === debouncedSearch) return undefined;

    const timer = setTimeout(() => {
      const nextParams = new URLSearchParams(searchParams);
      if (trimmed) {
        nextParams.set('search', trimmed);
      } else {
        nextParams.delete('search');
      }
      setSearchParams(nextParams, { replace: true });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, debouncedSearch, searchParams, setSearchParams]);

  const setStatusFilter = (nextStatus) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextStatus !== 'All') {
      nextParams.set('status', nextStatus);
    } else {
      nextParams.delete('status');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const fetchList = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getApplications({
        search: debouncedSearch,
        status: statusFilter,
        jobType: jobTypeFilter,
        sort: sortBy,
      });
      setApplications(data.applications || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch job applications.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, jobTypeFilter, sortBy]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const hasActiveFilters =
    Boolean(debouncedSearch) || statusFilter !== 'All' || jobTypeFilter !== 'All';

  const clearFilters = () => {
    setSearchInput('');
    setJobTypeFilter('All');
    setSearchParams({}, { replace: true });
  };

  const openAddForm = () => {
    setEditingApp(null);
    setIsFormOpen(true);
  };

  const openEditForm = (app) => {
    setViewingApp(null);
    setEditingApp(app);
    setIsFormOpen(true);
  };

  const handleSaveApplication = async (formData) => {
    setSubmitting(true);
    try {
      if (editingApp?._id) {
        await updateApplication(editingApp._id, formData);
        setToast({ type: 'success', message: 'Application updated successfully.' });
      } else {
        await createApplication(formData);
        setToast({ type: 'success', message: 'Application added successfully.' });
      }
      setIsFormOpen(false);
      setEditingApp(null);
      await fetchList();
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    setUpdatingStatusId(id);
    try {
      const data = await updateApplication(id, { status: nextStatus });
      setApplications((prev) => {
        const updated = prev.map((app) => (app._id === id ? data.application : app));
        if (statusFilter !== 'All' && nextStatus !== statusFilter) {
          return updated.filter((app) => app._id !== id);
        }
        return updated;
      });
      setToast({ type: 'success', message: `Status updated to ${nextStatus}.` });
    } catch (err) {
      setToast({ type: 'error', message: getErrorMessage(err, 'Failed to update status.') });
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingApp) return;
    setDeleting(true);

    try {
      await deleteApplication(deletingApp._id);
      setToast({ type: 'success', message: 'Application deleted successfully.' });
      setDeletingApp(null);
      setViewingApp(null);
      await fetchList();
    } catch (err) {
      setToast({ type: 'error', message: getErrorMessage(err, 'Failed to delete application.') });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Layout
      title="Applications"
      subtitle="Search, filter, and manage all your job applications"
      onQuickAdd={openAddForm}
    >
      {/* Toolbar: Search & Filters */}
      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by company, position, or location..."
              aria-label="Search job applications"
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={jobTypeFilter}
              onChange={(e) => setJobTypeFilter(e.target.value)}
              aria-label="Filter by job type"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="All">All Types</option>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort applications"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="newest">Newest Applied</option>
              <option value="oldest">Oldest Applied</option>
              <option value="company">Company (A–Z)</option>
              <option value="updated">Recently Updated</option>
            </select>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Status filter">
            {STATUS_FILTER_OPTIONS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            {!loading ? (
              <span>
                Showing <strong className="text-slate-700">{applications.length}</strong>{' '}
                {applications.length === 1 ? 'application' : 'applications'}
              </span>
            ) : null}
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {error ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchList}
            className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-sm ring-1 ring-rose-200 hover:bg-rose-100"
          >
            Retry
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <LoadingSpinner size="lg" label="Loading applications..." />
        </div>
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Briefcase className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            {hasActiveFilters ? 'No matching applications found' : 'No job applications yet'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {hasActiveFilters
              ? 'Try adjusting your search keywords or clearing the active status filter.'
              : 'Click the button below to add your first job or internship application.'}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Reset Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={openAddForm}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Add Application
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <section className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Company &amp; Role</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Type</th>
                    <th className="px-5 py-3.5">Applied Date</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app._id} className="transition hover:bg-slate-50/80">
                      <td className="px-5 py-4">
                        <div className="flex flex-col">
                          <button
                            type="button"
                            onClick={() => setViewingApp(app)}
                            className="w-fit text-left font-semibold text-slate-900 hover:text-blue-600"
                          >
                            {app.company}
                          </button>
                          <span className="text-xs text-slate-500">{app.position}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{app.location}</td>
                      <td className="px-5 py-4">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                          {app.jobType}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-slate-500">
                        {formatDate(app.appliedDate)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={app.status} />
                          <select
                            aria-label={`Change status for ${app.company}`}
                            value={app.status}
                            disabled={updatingStatusId === app._id}
                            onChange={(e) => handleStatusChange(app._id, e.target.value)}
                            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 transition hover:border-slate-300 disabled:opacity-50"
                          >
                            {APPLICATION_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {app.jobLink ? (
                            <a
                              href={app.jobLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open job posting"
                              aria-label={`Open job posting for ${app.company}`}
                              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-blue-600"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => setViewingApp(app)}
                            title="View details"
                            aria-label={`View details for ${app.company}`}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditForm(app)}
                            title="Edit application"
                            aria-label={`Edit ${app.company}`}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingApp(app)}
                            title="Delete application"
                            aria-label={`Delete ${app.company}`}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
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

          {/* Tablet & Mobile Card Layout */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
            {applications.map((app) => (
              <ApplicationCard
                key={app._id}
                application={app}
                onView={setViewingApp}
                onEdit={openEditForm}
                onDelete={setDeletingApp}
                onStatusChange={handleStatusChange}
                updatingId={updatingStatusId}
              />
            ))}
          </section>
        </>
      )}

      <ApplicationForm
        isOpen={isFormOpen}
        initialData={editingApp}
        onSubmit={handleSaveApplication}
        onClose={() => {
          setIsFormOpen(false);
          setEditingApp(null);
        }}
        submitting={submitting}
      />

      <ApplicationDetailsModal
        application={viewingApp}
        onClose={() => setViewingApp(null)}
        onEdit={openEditForm}
        onDelete={(app) => {
          setViewingApp(null);
          setDeletingApp(app);
        }}
      />

      <ConfirmationDialog
        isOpen={Boolean(deletingApp)}
        title="Delete Application"
        message={
          deletingApp
            ? `Are you sure you want to delete your ${deletingApp.position} application at ${deletingApp.company}? This action cannot be undone.`
            : ''
        }
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingApp(null)}
        loading={deleting}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </Layout>
  );
};

export default ApplicationsPage;
