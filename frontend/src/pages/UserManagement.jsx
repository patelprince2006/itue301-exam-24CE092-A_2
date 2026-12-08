import { useCallback, useEffect, useState } from 'react';
import { Trash2, UserPlus, X } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useAuth } from '../hooks/useAuth';
import { useNotification } from '../hooks/useNotification';
import {
  createAdminUser,
  deleteAdminUser,
  fetchAdminUsers,
  updateAdminUser,
} from '../services/parcelService';
import { REGEX, VALIDATION_MESSAGES } from '../utils/validators';

const EMPTY_USER = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'agent',
};

export const UserManagement = () => {
  const { user: currentUser } = useAuth();
  const { notifySuccess, notifyError } = useNotification();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_USER);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminUsers(roleFilter);
      setUsers(res.users || []);
    } catch {
      notifyError('Unable to load user accounts.');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, notifyError]);

  useEffect(() => {
    let active = true;
    fetchAdminUsers(roleFilter)
      .then((res) => {
        if (active) setUsers(res.users || []);
      })
      .catch(() => {
        if (active) notifyError('Unable to load user accounts.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [roleFilter, notifyError]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!REGEX.NAME.test(form.name.trim())) {
      notifyError(VALIDATION_MESSAGES.NAME);
      return;
    }
    if (!REGEX.EMAIL.test(form.email.trim())) {
      notifyError(VALIDATION_MESSAGES.EMAIL);
      return;
    }
    if (!REGEX.PHONE.test(form.phone.trim())) {
      notifyError(VALIDATION_MESSAGES.PHONE);
      return;
    }
    if (!REGEX.PASSWORD.test(form.password)) {
      notifyError(VALIDATION_MESSAGES.PASSWORD);
      return;
    }
    setSubmitting(true);
    try {
      await createAdminUser({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        role: form.role,
      });
      notifySuccess(`Created ${form.role} account for ${form.name}.`);
      setForm(EMPTY_USER);
      setShowForm(false);
      await loadUsers();
    } catch (err) {
      notifyError(err.response?.data?.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (targetUser, newRole) => {
    try {
      const res = await updateAdminUser(targetUser._id, { role: newRole });
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? res.user : u))
      );
      notifySuccess(`${targetUser.name}'s role updated to ${newRole}.`);
    } catch (err) {
      notifyError(err.response?.data?.message || 'Unable to update user role.');
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminUser(deleteTarget._id);
      setUsers((prev) => prev.filter((u) => u._id !== deleteTarget._id));
      notifySuccess(`Account for ${deleteTarget.name} removed.`);
      setDeleteTarget(null);
    } catch (err) {
      notifyError(err.response?.data?.message || 'Unable to remove user.');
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
              Accounts &amp; Delivery Agents
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage customer accounts, onboard delivery agents, and assign roles.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#1E293B]"
            >
              <option value="">All Roles</option>
              <option value="customer">Customers</option>
              <option value="agent">Delivery Agents</option>
              <option value="admin">Admins</option>
            </select>
            <button
              type="button"
              onClick={() => setShowForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <UserPlus className="h-4 w-4" />
              New Account
            </button>
          </div>
        </div>

        {showForm && (
          <form
            onSubmit={handleCreateUser}
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-[#142B45]">
                Create User / Agent Account
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
              />
              <input
                type="tel"
                required
                placeholder="Phone (+91 ...)"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Initial Password"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
              />
              <select
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:border-[#2563EB] focus:outline-none"
              >
                <option value="agent">Delivery Agent</option>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? 'Creating...' : 'Create Account'}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <LoadingSpinner label="Loading accounts..." />
        ) : (
          <div className="glass-panel overflow-x-auto rounded-2xl shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Name</th>
                  <th className="px-6 py-3.5">Email</th>
                  <th className="px-6 py-3.5">Phone</th>
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isSelf = u._id === currentUser?._id;
                  return (
                    <tr key={u._id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-semibold text-[#142B45]">
                        {u.name} {isSelf && <span className="text-xs text-slate-400">(You)</span>}
                      </td>
                      <td className="px-6 py-4 text-slate-600">{u.email}</td>
                      <td className="px-6 py-4 text-slate-600 tabular-nums">{u.phone}</td>
                      <td className="px-6 py-4">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                          className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold capitalize text-[#142B45] disabled:bg-slate-100 disabled:text-slate-500"
                        >
                          <option value="customer">customer</option>
                          <option value="agent">agent</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(u)}
                            className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1 text-xs font-medium text-[#DC2626] hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove User Account"
        message={`Remove "${deleteTarget?.name}" (${deleteTarget?.email})? Users with existing parcel history cannot be deleted.`}
        confirmLabel="Remove Account"
        cancelLabel="Cancel"
        loading={deleting}
        onConfirm={handleDeleteUser}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};

export default UserManagement;
