import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Package,
  RefreshCw,
  Search,
  Truck,
} from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { StatusBadge } from '../components/StatusBadge';
import { DashboardSkeleton } from '../components/SkeletonLoader';
import { TiltCard3D } from '../components/three/TiltCard3D';
import { AnimatedCounter } from '../components/three/AnimatedCounter';
import { useNotification } from '../hooks/useNotification';
import { fetchAllParcels, updateParcelStatus } from '../services/parcelService';
import { formatINR } from '../utils/calculateCharge';

const NEXT_STATUS_ACTION = {
  booked: {
    nextStatus: 'in-transit',
    label: 'Mark In Transit',
    buttonClass: 'bg-[#2563EB] hover:bg-blue-700 text-white',
  },
  'in-transit': {
    nextStatus: 'out-for-delivery',
    label: 'Mark Out for Delivery',
    buttonClass: 'bg-purple-600 hover:bg-purple-700 text-white',
  },
  'out-for-delivery': {
    nextStatus: 'delivered',
    label: 'Mark Delivered',
    buttonClass: 'bg-[#16A34A] hover:bg-emerald-700 text-white',
  },
};

export const AgentPanel = () => {
  const { notifySuccess, notifyError } = useNotification();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadParcels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAllParcels('all');
      setParcels(res.parcels || []);
    } catch {
      setError('Unable to load dispatch queue. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchAllParcels('all')
      .then((res) => {
        if (active) {
          setParcels(res.parcels || []);
          setError('');
        }
      })
      .catch(() => {
        if (active) setError('Unable to load dispatch queue. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAdvanceStatus = async (parcel) => {
    const action = NEXT_STATUS_ACTION[parcel.status];
    if (!action) return;

    setUpdatingId(parcel._id);
    try {
      const res = await updateParcelStatus(parcel._id, {
        status: action.nextStatus,
        expectedCurrentStatus: parcel.status,
      });
      setParcels((prev) =>
        prev.map((item) => (item._id === parcel._id ? res.parcel : item))
      );
      notifySuccess(
        `Parcel ${parcel.trackingId} updated to "${action.nextStatus.replace(/-/g, ' ')}".`
      );
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Failed to update parcel status.';
      notifyError(msg);
      if (err.response?.status === 409) {
        loadParcels();
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredParcels = parcels.filter((parcel) => {
    if (statusFilter === 'active') {
      if (['delivered', 'cancelled'].includes(parcel.status)) return false;
    } else if (statusFilter !== 'all' && parcel.status !== statusFilter) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        parcel.trackingId?.toLowerCase().includes(q) ||
        parcel.destinationCity?.toLowerCase().includes(q) ||
        parcel.originHubId?.city?.toLowerCase().includes(q) ||
        parcel.customerId?.name?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeCount = parcels.filter(
    (p) => !['delivered', 'cancelled'].includes(p.status)
  ).length;
  const outForDeliveryCount = parcels.filter(
    (p) => p.status === 'out-for-delivery'
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Field Operations
            </p>
            <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-[#142B45]">
              Agent Dispatch Panel
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Process parcel handoffs safely with atomic state-guarded status updates.
            </p>
          </div>
          <button
            type="button"
            onClick={loadParcels}
            disabled={loading}
            className="inline-flex items-center gap-2 self-start rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Queue
          </button>
        </div>

        {/* Agent Summary Metrics */}
        <div className="grid gap-4 sm:grid-cols-3">
          <TiltCard3D className="glass-panel rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
              <span>Active Queue</span>
              <Truck className="h-4 w-4 text-[#2563EB]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#142B45]">
              <AnimatedCounter value={activeCount} />
            </p>
          </TiltCard3D>
          <TiltCard3D className="glass-panel rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
              <span>Out for Delivery</span>
              <Package className="h-4 w-4 text-purple-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#142B45]">
              <AnimatedCounter value={outForDeliveryCount} />
            </p>
          </TiltCard3D>
          <TiltCard3D className="glass-panel rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
              <span>Delivered</span>
              <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#16A34A]">
              <AnimatedCounter value={deliveredCount} />
            </p>
          </TiltCard3D>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tracking ID, city, or customer..."
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-[#1E293B] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { key: 'active', label: 'Active Queue' },
              { key: 'booked', label: 'Booked' },
              { key: 'in-transit', label: 'In Transit' },
              { key: 'out-for-delivery', label: 'Out for Delivery' },
              { key: 'delivered', label: 'Delivered' },
              { key: 'all', label: 'All' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === tab.key
                    ? 'bg-[#142B45] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-[#DC2626]">
            {error}
          </div>
        ) : filteredParcels.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
            <p className="text-base font-semibold text-[#142B45]">
              No matching shipments in this queue
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try switching the status filter or clearing the search box.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Tracking ID</th>
                  <th className="px-5 py-3.5">Route</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Specs</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Last Updated By</th>
                  <th className="px-5 py-3.5 text-right">Next Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredParcels.map((parcel) => {
                  const action = NEXT_STATUS_ACTION[parcel.status];
                  const isUpdating = updatingId === parcel._id;

                  return (
                    <tr key={parcel._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <span className="font-mono text-xs font-semibold text-[#142B45]">
                          {parcel.trackingId}
                        </span>
                        {parcel.serviceType === 'express' && (
                          <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200">
                            EXPRESS
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#1E293B]">
                          {parcel.originHubId?.city || 'Origin'} →{' '}
                          {parcel.destinationCity}
                        </p>
                        <p className="text-xs text-slate-500">
                          {parcel.originHubId?.name}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#1E293B]">
                          {parcel.customerId?.name || 'Customer'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {parcel.customerId?.phone || '—'}
                        </p>
                      </td>
                      <td className="px-5 py-4 tabular-nums">
                        <p className="font-medium text-[#1E293B]">{parcel.weightKg} kg</p>
                        <p className="text-xs text-slate-500">
                          {formatINR(parcel.charge)}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={parcel.status} />
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {parcel.lastUpdatedBy?.name || 'System'}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {action ? (
                          <button
                            type="button"
                            onClick={() => handleAdvanceStatus(parcel)}
                            disabled={isUpdating}
                            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${action.buttonClass}`}
                          >
                            <span>
                              {isUpdating ? 'Updating...' : action.label}
                            </span>
                            {!isUpdating && <ArrowRight className="h-3.5 w-3.5" />}
                          </button>
                        ) : (
                          <span className="text-xs font-medium text-slate-400">
                            No action needed
                          </span>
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
    </AdminLayout>
  );
};

export default AgentPanel;
