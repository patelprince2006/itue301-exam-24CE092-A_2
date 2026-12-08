import { useCallback, useEffect, useState } from 'react';
import { Building2, Edit3, Plus, Power, Trash2, X } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useNotification } from '../hooks/useNotification';
import {
  createHub,
  deleteHub,
  fetchHubs,
  updateHub,
} from '../services/parcelService';
import { REGEX, VALIDATION_MESSAGES } from '../utils/validators';

const EMPTY_FORM = {
  name: '',
  city: '',
  pincode: '',
  isOperational: true,
};

export const HubManagement = () => {
  const { notifySuccess, notifyError } = useNotification();

  const [hubs, setHubs] = useState([]);
  const [cacheMeta, setCacheMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadHubs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchHubs(false);
      setHubs(res.hubs || []);
      setCacheMeta({
        cached: res.cached,
        header: res.cacheHeader,
        responseTimeMs: res.responseTimeMs,
      });
    } catch {
      setError('Unable to load courier hubs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchHubs(false)
      .then((res) => {
        if (active) {
          setHubs(res.hubs || []);
          setCacheMeta({
            cached: res.cached,
            header: res.cacheHeader,
            responseTimeMs: res.responseTimeMs,
          });
          setError('');
        }
      })
      .catch(() => {
        if (active) setError('Unable to load courier hubs.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEditForm = (hub) => {
    setEditingId(hub._id);
    setForm({
      name: hub.name,
      city: hub.city,
      pincode: hub.pincode,
      isOperational: hub.isOperational,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!REGEX.HUB_NAME.test(form.name.trim())) {
      notifyError(VALIDATION_MESSAGES.HUB_NAME);
      return;
    }
    if (!REGEX.CITY.test(form.city.trim())) {
      notifyError(VALIDATION_MESSAGES.CITY);
      return;
    }
    if (!REGEX.PINCODE.test(form.pincode.trim())) {
      notifyError(VALIDATION_MESSAGES.PINCODE);
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await updateHub(editingId, {
          name: form.name.trim(),
          city: form.city.trim(),
          pincode: form.pincode.trim(),
          isOperational: form.isOperational,
        });
        notifySuccess('Hub updated and cache invalidated.');
      } else {
        await createHub({
          name: form.name.trim(),
          city: form.city.trim(),
          pincode: form.pincode.trim(),
          isOperational: form.isOperational,
        });
        notifySuccess('New hub created and cache invalidated.');
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadHubs();
    } catch (err) {
      notifyError(err.response?.data?.message || 'Unable to save hub.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (hub) => {
    try {
      const res = await updateHub(hub._id, {
        isOperational: !hub.isOperational,
      });
      setHubs((prev) =>
        prev.map((h) => (h._id === hub._id ? res.hub : h))
      );
      notifySuccess(
        `${hub.name} marked ${res.hub.isOperational ? 'Operational' : 'Inactive'}.`
      );
    } catch (err) {
      notifyError(err.response?.data?.message || 'Failed to update hub status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteHub(deleteTarget._id);
      setHubs((prev) => prev.filter((h) => h._id !== deleteTarget._id));
      notifySuccess(`Hub "${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
    } catch (err) {
      notifyError(err.response?.data?.message || 'Unable to delete hub.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#142B45]">
              Hub Management
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Add, edit, or deactivate regional sorting centers. Changes invalidate hub cache automatically.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {cacheMeta && (
              <span className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 tabular-nums">
                X-Cache: <strong className="text-[#142B45]">{cacheMeta.header}</strong> (
                {cacheMeta.responseTimeMs} ms)
              </span>
            )}
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Add Hub
            </button>
          </div>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-[#142B45]">
                {editingId ? 'Edit Hub Details' : 'Register New Hub'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Hub Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Mumbai Central Hub"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  City
                </label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                  placeholder="Mumbai"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  6-Digit Pincode
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
                  placeholder="400008"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isOperational}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, isOperational: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
                />
                Operational (visible for new customer bookings)
              </label>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-md bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Hub'}
                </button>
              </div>
            </div>
          </form>
        )}

        {loading ? (
          <LoadingSpinner label="Loading courier hubs..." />
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-[#DC2626]">
            {error}
          </div>
        ) : (
          <div className="glass-panel overflow-x-auto rounded-2xl shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Hub Name</th>
                  <th className="px-6 py-3.5">City</th>
                  <th className="px-6 py-3.5">Pincode</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hubs.map((hub) => (
                  <tr key={hub._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-semibold text-[#142B45]">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-slate-400" />
                        {hub.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[#1E293B]">{hub.city}</td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-600 tabular-nums">
                      {hub.pincode}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          hub.isOperational
                            ? 'border-emerald-200 bg-emerald-50 text-[#16A34A]'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        {hub.isOperational ? 'Operational' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(hub)}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(hub)}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Power className="h-3.5 w-3.5" />
                          {hub.isOperational ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(hub)}
                          className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1 text-xs font-medium text-[#DC2626] hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Hub"
        message={`Delete "${deleteTarget?.name}" (${deleteTarget?.city})? Hubs with existing parcel bookings cannot be deleted and should be deactivated instead.`}
        confirmLabel="Delete Hub"
        cancelLabel="Cancel"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};

export default HubManagement;
