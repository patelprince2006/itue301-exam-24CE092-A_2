import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search, XCircle } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useNotification } from '../hooks/useNotification';
import {
  cancelParcel,
  fetchAdminParcels,
} from '../services/parcelService';
import { formatINR } from '../utils/calculateCharge';

export const ParcelManagement = () => {
  const { notifySuccess, notifyError } = useNotification();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadParcels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminParcels('all');
      setParcels(res.parcels || []);
    } catch {
      setError('Unable to load platform parcels.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminParcels('all')
      .then((res) => {
        if (active) {
          setParcels(res.parcels || []);
          setError('');
        }
      })
      .catch(() => {
        if (active) setError('Unable to load platform parcels.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await cancelParcel(cancelTarget._id);
      setParcels((prev) =>
        prev.map((p) => (p._id === cancelTarget._id ? res.parcel : p))
      );
      notifySuccess(`Parcel ${cancelTarget.trackingId} cancelled.`);
      setCancelTarget(null);
    } catch (err) {
      notifyError(err.response?.data?.message || 'Unable to cancel parcel.');
    } finally {
      setCancelling(false);
    }
  };

  const filtered = parcels.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        p.trackingId?.toLowerCase().includes(q) ||
        p.destinationCity?.toLowerCase().includes(q) ||
        p.customerId?.name?.toLowerCase().includes(q) ||
        p.customerId?.email?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#142B45]">
              All Parcels
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Monitor every booking across regional hubs and delivery tiers.
            </p>
          </div>
          <button
            type="button"
            onClick={loadParcels}
            disabled={loading}
            className="inline-flex items-center gap-2 self-start rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tracking ID, customer, or city..."
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#1E293B] focus:border-[#2563EB] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="booked">Booked</option>
            <option value="in-transit">In Transit</option>
            <option value="out-for-delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading all parcels..." />
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-[#DC2626]">
            {error}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Tracking ID</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Route</th>
                  <th className="px-5 py-3.5">Weight / Tier</th>
                  <th className="px-5 py-3.5">Charge</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((parcel) => (
                  <tr key={parcel._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#142B45]">
                      {parcel.trackingId}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#1E293B]">
                        {parcel.customerId?.name || '—'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {parcel.customerId?.email || ''}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">
                      {parcel.originHubId?.city || 'Hub'} → {parcel.destinationCity}
                    </td>
                    <td className="px-5 py-4 capitalize text-slate-600 tabular-nums">
                      {parcel.weightKg} kg · {parcel.serviceType}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#142B45] tabular-nums">
                      {formatINR(parcel.charge)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={parcel.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      {parcel.status === 'booked' ? (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(parcel)}
                          className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-[#DC2626] hover:bg-red-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Customer Booking"
        message={`Cancel parcel ${cancelTarget?.trackingId} (${cancelTarget?.destinationCity})?`}
        confirmLabel="Cancel Parcel"
        cancelLabel="Keep"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => !cancelling && setCancelTarget(null)}
      />
    </AdminLayout>
  );
};

export default ParcelManagement;
