import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Eye,
  Pencil,
  Plus,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import Layout from '../components/Layout.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ApplicationForm from '../components/ApplicationForm.jsx';
import ApplicationDetailsModal from '../components/ApplicationDetailsModal.jsx';
import ConfirmationDialog from '../components/ConfirmationDialog.jsx';
import Toast from '../components/Toast.jsx';
import useAuth from '../hooks/useAuth.js';
import {
  createApplication,
  deleteApplication,
  getApplicationStats,
  updateApplication,
} from '../services/applicationService.js';
import { getErrorMessage } from '../services/api.js';
import { formatDate } from '../utils/constants.js';

const initialStats = {
  total: 0,
  applied: 0,
  interview: 0,
  selected: 0,
  rejected: 0,
};

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(initialStats);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [viewingApp, setViewingApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState(null);

  const firstName = (user?.name || 'there').trim().split(' ')[0];

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getApplicationStats();
      setStats(data.stats || initialStats);
      setRecentApplications(data.recentApplications || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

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
      await loadDashboard();
    } finally {
      setSubmitting(false);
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
      await loadDashboard();
    } catch (err) {
      setToast({ type: 'error', message: getErrorMessage(err, 'Failed to delete application.') });
    } finally {
      setDeleting(false);
    }
  };

  const statItems = [
    {
      title: 'Total Applications',
      value: stats.total,
      icon: Briefcase,
      iconBg: 'bg-slate-100 text-slate-700',
      onClick: () => navigate('/applications'),
    },
    {
      title: 'Applied',
      value: stats.applied,
      icon: Send,
      iconBg: 'bg-blue-50 text-blue-600',
      onClick: () => navigate('/applications?status=Applied'),
    },
    {
      title: 'Interview',
      value: stats.interview,
      icon: CalendarClock,
      iconBg: 'bg-amber-50 text-amber-600',
      onClick: () => navigate('/applications?status=Interview'),
    },
    {
      title: 'Selected',
      value: stats.selected,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      onClick: () => navigate('/applications?status=Selected'),
    },
    {
      title: 'Rejected',
      value: stats.rejected,
      icon: XCircle,
      iconBg: 'bg-rose-50 text-rose-600',
      onClick: () => navigate('/applications?status=Rejected'),
    },
  ];

  return (
    <Layout
      title="Dashboard"
      subtitle="Overview of your job application pipeline"
      onQuickAdd={openAddForm}
    >
      {/* Welcome Banner */}
      <section className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Welcome back, {firstName}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track your progress across every application stage and stay ready for upcoming
            interviews.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Link
            to="/applications"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Quick Add
          </button>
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
            onClick={loadDashboard}
            className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-sm ring-1 ring-rose-200 transition hover:bg-rose-100"
          >
            Retry
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <LoadingSpinner size="lg" label="Loading dashboard data..." />
        </div>
      ) : (
        <>
          {/* Statistics Grid */}
          <section
            aria-label="Application statistics"
            className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
          >
            {statItems.map((item) => (
              <StatCard
                key={item.title}
                title={item.title}
                value={item.value}
                icon={item.icon}
                iconBg={item.iconBg}
                onClick={item.onClick}
              />
            ))}
          </section>

          {/* Recent Applications */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Recent Applications</h3>
                <p className="text-xs text-slate-500">Your 5 most recently added opportunities</p>
              </div>
              <Link
                to="/applications"
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 transition hover:text-blue-700"
              >
                Manage all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {recentApplications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                  <Briefcase className="h-6 w-6" />
                </div>
                <h4 className="mt-4 text-base font-semibold text-slate-900">
                  No applications yet
                </h4>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  Start tracking your job hunt by adding your first internship or full-time role.
                </p>
                <button
                  type="button"
                  onClick={openAddForm}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  Add Your First Application
                </button>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-6 py-3">Company</th>
                        <th className="px-6 py-3">Position</th>
                        <th className="px-6 py-3">Location</th>
                        <th className="px-6 py-3">Type</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Applied</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recentApplications.map((app) => (
                        <tr key={app._id} className="transition hover:bg-slate-50/80">
                          <td className="px-6 py-3.5 font-semibold text-slate-900">
                            {app.company}
                          </td>
                          <td className="px-6 py-3.5 text-slate-700">{app.position}</td>
                          <td className="px-6 py-3.5 text-slate-600">{app.location}</td>
                          <td className="px-6 py-3.5 text-slate-600">{app.jobType}</td>
                          <td className="px-6 py-3.5">
                            <StatusBadge status={app.status} />
                          </td>
                          <td className="px-6 py-3.5 whitespace-nowrap text-slate-500">
                            {formatDate(app.appliedDate)}
                          </td>
                          <td className="px-6 py-3.5">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => setViewingApp(app)}
                                title="View details"
                                aria-label={`View ${app.company}`}
                                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditForm(app)}
                                title="Edit"
                                aria-label={`Edit ${app.company}`}
                                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingApp(app)}
                                title="Delete"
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

                {/* Mobile List */}
                <div className="divide-y divide-slate-100 md:hidden">
                  {recentApplications.map((app) => (
                    <div key={app._id} className="space-y-2 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">{app.position}</p>
                          <p className="truncate text-sm text-slate-600">{app.company}</p>
                        </div>
                        <StatusBadge status={app.status} />
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>
                          {app.location} · {app.jobType}
                        </span>
                        <span>{formatDate(app.appliedDate)}</span>
                      </div>
                      <div className="flex items-center justify-end gap-1 pt-1">
                        <button
                          type="button"
                          onClick={() => setViewingApp(app)}
                          className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditForm(app)}
                          className="rounded-lg px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingApp(app)}
                          className="rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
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

export default DashboardPage;
