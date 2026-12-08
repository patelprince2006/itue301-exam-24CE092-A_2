import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Building2,
  CheckCircle2,
  Database,
  IndianRupee,
  Package,
  RefreshCw,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { StatusBadge } from '../components/StatusBadge';
import { DashboardSkeleton } from '../components/SkeletonLoader';
import { TiltCard3D } from '../components/three/TiltCard3D';
import { AnimatedCounter } from '../components/three/AnimatedCounter';
import { fetchAdminDashboard } from '../services/parcelService';
import { formatINR } from '../utils/calculateCharge';

export const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminDashboard();
      setData(res);
    } catch {
      setError('Unable to load administrator dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminDashboard()
      .then((res) => {
        if (active) {
          setData(res);
          setError('');
        }
      })
      .catch(() => {
        if (active) setError('Unable to load administrator dashboard metrics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats;
  const cacheStats = data?.cacheStats;
  const recentBookings = data?.recentBookings || [];
  const recentActivity = data?.recentActivity || [];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Operations Control
            </p>
            <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-[#142B45]">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Live courier volume, revenue telemetry, hub cache metrics, and async event logs.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              to="/admin/hubs"
              className="rounded-md bg-[#142B45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d3b5e]"
            >
              Manage Hubs
            </Link>
          </div>
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-[#DC2626]">
            {error}
          </div>
        ) : (
          <>
            {/* Primary KPI Row */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <TiltCard3D className="glass-panel rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
                  <span>Total Users</span>
                  <Users className="h-4 w-4 text-[#2563EB]" />
                </div>
                <p className="mt-2.5 text-2xl font-bold text-[#142B45]">
                  <AnimatedCounter value={stats?.totalUsers ?? 0} />
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {stats?.totalCustomers ?? 0} customers · {stats?.totalAgents ?? 0} agents
                </p>
              </TiltCard3D>

              <TiltCard3D className="glass-panel rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
                  <span>Total Parcels</span>
                  <Package className="h-4 w-4 text-[#142B45]" />
                </div>
                <p className="mt-2.5 text-2xl font-bold text-[#142B45]">
                  <AnimatedCounter value={stats?.totalParcels ?? 0} />
                </p>
                <p className="mt-1 text-xs text-slate-500">All recorded shipments</p>
              </TiltCard3D>

              <TiltCard3D className="glass-panel rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
                  <span>Active Hubs</span>
                  <Building2 className="h-4 w-4 text-[#2563EB]" />
                </div>
                <p className="mt-2.5 text-2xl font-bold text-[#142B45] tabular-nums">
                  <AnimatedCounter value={stats?.activeHubs ?? 0} />
                  <span className="text-sm font-normal text-slate-400">
                    {' '}
                    / {stats?.totalHubs ?? 0}
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-500">Operational dispatch hubs</p>
              </TiltCard3D>

              <TiltCard3D className="glass-panel rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
                  <span>Delivered</span>
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                </div>
                <p className="mt-2.5 text-2xl font-bold text-[#16A34A]">
                  <AnimatedCounter value={stats?.deliveredParcels ?? 0} />
                </p>
                <p className="mt-1 text-xs text-slate-500">Completed consignments</p>
              </TiltCard3D>

              <TiltCard3D className="glass-panel rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
                  <span>Net Revenue</span>
                  <IndianRupee className="h-4 w-4 text-[#16A34A]" />
                </div>
                <p className="mt-2.5 text-2xl font-bold text-[#142B45]">
                  <AnimatedCounter value={stats?.totalRevenue ?? 0} prefix="₹" />
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Std {formatINR(stats?.standardRevenue)} · Exp{' '}
                  {formatINR(stats?.expressRevenue)}
                </p>
              </TiltCard3D>
            </section>

            {/* Status Breakdown & Cache / Activity Panels */}
            <section className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
                <h2 className="text-base font-semibold text-[#142B45]">
                  Parcel Status Overview
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Live distribution across fulfillment lifecycle stages.
                </p>

                <div className="mt-4 space-y-3">
                  {[
                    { key: 'booked', label: 'Booked', bar: 'bg-[#2563EB]' },
                    { key: 'in-transit', label: 'In Transit', bar: 'bg-[#F59E0B]' },
                    {
                      key: 'out-for-delivery',
                      label: 'Out for Delivery',
                      bar: 'bg-purple-600',
                    },
                    { key: 'delivered', label: 'Delivered', bar: 'bg-[#16A34A]' },
                    { key: 'cancelled', label: 'Cancelled', bar: 'bg-slate-400' },
                  ].map((item) => {
                    const count = stats?.statusBreakdown?.[item.key] ?? 0;
                    const pct =
                      stats?.totalParcels > 0
                        ? Math.round((count / stats.totalParcels) * 100)
                        : 0;
                    return (
                      <div key={item.key}>
                        <div className="flex justify-between text-xs font-medium text-slate-700">
                          <span>{item.label}</span>
                          <span className="tabular-nums">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${item.bar}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="flex items-center gap-2 text-base font-semibold text-[#142B45]">
                      <Database className="h-4 w-4 text-[#2563EB]" />
                      In-Memory Hub Cache Performance
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      node-cache telemetry for GET /api/v1/hubs (TTL {cacheStats?.ttlSeconds}s)
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
                    {cacheStats?.hitRatePercent ?? 0}% Hit Rate
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-md border border-slate-100 bg-slate-50 p-3">
                    <dt className="text-[11px] font-medium text-slate-500">Cache Hits</dt>
                    <dd className="mt-1 text-lg font-bold text-[#16A34A] tabular-nums">
                      {cacheStats?.hits ?? 0}
                    </dd>
                  </div>
                  <div className="rounded-md border border-slate-100 bg-slate-50 p-3">
                    <dt className="text-[11px] font-medium text-slate-500">Cache Misses</dt>
                    <dd className="mt-1 text-lg font-bold text-[#F59E0B] tabular-nums">
                      {cacheStats?.misses ?? 0}
                    </dd>
                  </div>
                  <div className="rounded-md border border-slate-100 bg-slate-50 p-3">
                    <dt className="text-[11px] font-medium text-slate-500">Avg Hit Time</dt>
                    <dd className="mt-1 text-lg font-bold text-[#142B45] tabular-nums">
                      {cacheStats?.avgHitTimeMs ?? 0} ms
                    </dd>
                  </div>
                  <div className="rounded-md border border-slate-100 bg-slate-50 p-3">
                    <dt className="text-[11px] font-medium text-slate-500">Avg Miss Time</dt>
                    <dd className="mt-1 text-lg font-bold text-[#142B45] tabular-nums">
                      {cacheStats?.avgMissTimeMs ?? 0} ms
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-[#142B45]">
                    <Activity className="h-4 w-4 text-[#2563EB]" />
                    Background EventEmitter Activity
                  </h3>
                  {recentActivity.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">
                      No background events recorded in the current server session yet. Book a
                      parcel, update status, or modify a hub to trigger async processing.
                    </p>
                  ) : (
                    <ul className="mt-2.5 max-h-40 space-y-2 overflow-y-auto pr-1">
                      {recentActivity.slice(0, 8).map((act) => (
                        <li
                          key={act.id}
                          className="flex items-start justify-between gap-3 rounded border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-[#142B45]">{act.title}</p>
                            <p className="text-slate-600">{act.detail}</p>
                          </div>
                          <span className="shrink-0 text-[11px] text-slate-400 tabular-nums">
                            {new Date(act.timestamp).toLocaleTimeString('en-IN')}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>

            {/* Recent Bookings Table */}
            <section className="rounded-lg border border-slate-200 bg-white shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <div>
                  <h2 className="text-base font-semibold text-[#142B45]">
                    Recent Bookings
                  </h2>
                  <p className="text-xs text-slate-500">
                    Latest shipments registered across all customer accounts.
                  </p>
                </div>
                <Link
                  to="/admin/parcels"
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  View all parcels →
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Tracking ID</th>
                      <th className="px-6 py-3">Customer</th>
                      <th className="px-6 py-3">Origin Hub</th>
                      <th className="px-6 py-3">Destination</th>
                      <th className="px-6 py-3">Tier</th>
                      <th className="px-6 py-3">Charge</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentBookings.map((parcel) => (
                      <tr key={parcel._id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#142B45]">
                          {parcel.trackingId}
                        </td>
                        <td className="px-6 py-3.5 text-[#1E293B]">
                          {parcel.customerId?.name || 'Customer'}
                        </td>
                        <td className="px-6 py-3.5 text-slate-600">
                          {parcel.originHubId?.city || '—'}
                        </td>
                        <td className="px-6 py-3.5 font-medium text-[#1E293B]">
                          {parcel.destinationCity}
                        </td>
                        <td className="px-6 py-3.5 capitalize text-slate-600">
                          {parcel.serviceType}
                        </td>
                        <td className="px-6 py-3.5 font-semibold text-[#142B45] tabular-nums">
                          {formatINR(parcel.charge)}
                        </td>
                        <td className="px-6 py-3.5">
                          <StatusBadge status={parcel.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
