import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Package,
  PackagePlus,
  Truck,
} from 'lucide-react';
import { CustomerLayout } from '../layouts/CustomerLayout';
import { DashboardSkeleton } from '../components/SkeletonLoader';
import { StatusBadge } from '../components/StatusBadge';
import { TiltCard3D } from '../components/three/TiltCard3D';
import { AnimatedCounter } from '../components/three/AnimatedCounter';
import { useAuth } from '../hooks/useAuth';
import { fetchMyParcels } from '../services/parcelService';
import { formatINR } from '../utils/calculateCharge';

export const CustomerDashboard = () => {
  const { user } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const res = await fetchMyParcels();
        if (active) setParcels(res.parcels || []);
      } catch {
        if (active) setError('Unable to load your dashboard metrics right now.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const totalParcels = parcels.length;
  const deliveredParcels = parcels.filter((p) => p.status === 'delivered').length;
  const inTransitParcels = parcels.filter((p) =>
    ['in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const bookedParcels = parcels.filter((p) => p.status === 'booked').length;
  const recentBookings = parcels.slice(0, 5);

  return (
    <CustomerLayout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-800/10 bg-gradient-to-r from-[#0F2440] via-[#142B45] to-[#1D3E66] p-6 text-white shadow-lg sm:flex sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              Customer Workspace
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
              Welcome back, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Schedule courier pickups, compare standard vs express fares, and track active shipments.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-3 sm:mt-0">
            <Link
              to="/my-parcels"
              className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-md hover:bg-white/20"
            >
              View All Parcels
            </Link>
            <Link
              to="/book"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-600/30 hover:bg-blue-500"
            >
              <PackagePlus className="h-4 w-4" />
              Book New Parcel
            </Link>
          </div>
        </section>

        {loading ? (
          <DashboardSkeleton />
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-[#DC2626]">
            {error}
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <TiltCard3D className="glass-panel rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Parcels
                  </span>
                  <Package className="h-4 w-4 text-[#142B45]" />
                </div>
                <p className="mt-3 text-2xl font-bold text-[#142B45]">
                  <AnimatedCounter value={totalParcels} />
                </p>
                <p className="mt-1 text-xs text-slate-500">All-time shipments</p>
              </TiltCard3D>

              <TiltCard3D className="glass-panel rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Delivered
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                </div>
                <p className="mt-3 text-2xl font-bold text-[#16A34A]">
                  <AnimatedCounter value={deliveredParcels} />
                </p>
                <p className="mt-1 text-xs text-slate-500">Completed deliveries</p>
              </TiltCard3D>

              <TiltCard3D className="glass-panel rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    In Transit
                  </span>
                  <Truck className="h-4 w-4 text-[#F59E0B]" />
                </div>
                <p className="mt-3 text-2xl font-bold text-[#142B45]">
                  <AnimatedCounter value={inTransitParcels} />
                </p>
                <p className="mt-1 text-xs text-slate-500">En route &amp; out for delivery</p>
              </TiltCard3D>

              <TiltCard3D className="glass-panel rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Awaiting Dispatch
                  </span>
                  <Clock className="h-4 w-4 text-[#2563EB]" />
                </div>
                <p className="mt-3 text-2xl font-bold text-[#2563EB]">
                  <AnimatedCounter value={bookedParcels} />
                </p>
                <p className="mt-1 text-xs text-slate-500">Booked &amp; cancellable</p>
              </TiltCard3D>
            </section>

            {/* Recent Bookings */}
            <section className="rounded-lg border border-slate-200 bg-white shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <div>
                  <h2 className="text-base font-semibold text-[#142B45]">
                    Recent Bookings
                  </h2>
                  <p className="text-xs text-slate-500">
                    Your latest parcel consignments and live delivery statuses.
                  </p>
                </div>
                <Link
                  to="/my-parcels"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Manage all
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {recentBookings.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    No parcels booked yet.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Create your first shipment to get a real-time tracking ID.
                  </p>
                  <Link
                    to="/book"
                    className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <PackagePlus className="h-4 w-4" />
                    Book a Parcel
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-6 py-3">Tracking ID</th>
                        <th className="px-6 py-3">Origin Hub</th>
                        <th className="px-6 py-3">Destination</th>
                        <th className="px-6 py-3">Service</th>
                        <th className="px-6 py-3">Weight</th>
                        <th className="px-6 py-3">Charge</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recentBookings.map((parcel) => (
                        <tr key={parcel._id} className="hover:bg-slate-50/70">
                          <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#142B45]">
                            <Link
                              to={`/track/${parcel.trackingId}`}
                              className="hover:text-[#2563EB] hover:underline"
                            >
                              {parcel.trackingId}
                            </Link>
                          </td>
                          <td className="px-6 py-3.5 text-slate-700">
                            {parcel.originHubId?.city || 'Hub'}
                          </td>
                          <td className="px-6 py-3.5 font-medium text-[#1E293B]">
                            {parcel.destinationCity}
                          </td>
                          <td className="px-6 py-3.5 capitalize text-slate-600">
                            {parcel.serviceType}
                          </td>
                          <td className="px-6 py-3.5 text-slate-600 tabular-nums">
                            {parcel.weightKg} kg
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
              )}
            </section>
          </>
        )}
      </div>
    </CustomerLayout>
  );
};

export default CustomerDashboard;
