import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, Package, Search, Zap } from 'lucide-react';
import { NavBar } from '../components/NavBar';
import { CustomerLayout } from '../layouts/CustomerLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { trackParcel } from '../services/parcelService';
import { formatINR } from '../utils/calculateCharge';
import { REGEX, VALIDATION_MESSAGES } from '../utils/validators';

const TIMELINE_STEPS = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const TrackParcelContent = () => {
  const { trackingId: paramId } = useParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(paramId || '');
  const [parcel, setParcel] = useState(null);
  const [loading, setLoading] = useState(Boolean(paramId));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!paramId) return;
    let active = true;
    const clean = String(paramId).trim().toUpperCase();
    trackParcel(clean)
      .then((res) => {
        if (active) {
          setQuery(clean);
          setParcel(res.parcel);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setParcel(null);
          setError(
            err.response?.data?.message || `No parcel found with tracking ID ${clean}.`
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [paramId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = query.trim().toUpperCase();
    if (!clean) return;
    if (!REGEX.TRACKING_ID.test(clean)) {
      setError(VALIDATION_MESSAGES.TRACKING_ID);
      setParcel(null);
      return;
    }
    navigate(`/track/${encodeURIComponent(clean)}`);
  };

  const currentStepIndex = parcel ? TIMELINE_STEPS.indexOf(parcel.status) : -1;

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-[#142B45]">
          Real-Time Parcel Tracking
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter a SwiftParcel tracking ID to inspect shipment milestones and route status.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter tracking ID (e.g. SP-20261208-A1B2C3)"
              className="w-full rounded-md border border-slate-300 py-2.5 pl-10 pr-3 text-sm font-mono uppercase text-[#1E293B] placeholder:normal-case placeholder:font-sans focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Track Shipment
          </button>
        </form>
      </div>

      {loading && <LoadingSpinner label="Looking up shipment status..." />}

      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-[#DC2626]">
          {error}
        </div>
      )}

      {!loading && parcel && (
        <div className="glass-panel space-y-6 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2.5">
                <Package className="h-5 w-5 text-[#142B45]" />
                <span className="font-mono text-lg font-bold text-[#142B45]">
                  {parcel.trackingId}
                </span>
                {parcel.serviceType === 'express' && (
                  <span className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
                    <Zap className="h-3 w-3" />
                    EXPRESS
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Origin: {parcel.originHubId?.name} ({parcel.originHubId?.city}) →{' '}
                Destination: {parcel.destinationCity}
              </p>
            </div>
            <StatusBadge status={parcel.status} />
          </div>

          <dl className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-md bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Origin Hub</dt>
              <dd className="mt-1 text-sm font-semibold text-[#1E293B]">
                {parcel.originHubId?.city || '—'}
              </dd>
            </div>
            <div className="rounded-md bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Destination City</dt>
              <dd className="mt-1 text-sm font-semibold text-[#1E293B]">
                {parcel.destinationCity}
              </dd>
            </div>
            <div className="rounded-md bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Weight &amp; Tier</dt>
              <dd className="mt-1 text-sm font-semibold text-[#1E293B] capitalize tabular-nums">
                {parcel.weightKg} kg · {parcel.serviceType}
              </dd>
            </div>
            <div className="rounded-md bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Total Charge</dt>
              <dd className="mt-1 text-sm font-bold text-[#142B45] tabular-nums">
                {formatINR(parcel.charge)}
              </dd>
            </div>
          </dl>

          {parcel.status !== 'cancelled' && (
            <div className="pt-2">
              <h2 className="text-sm font-semibold text-[#142B45]">
                Delivery Progress
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                {TIMELINE_STEPS.map((step, idx) => {
                  const completed = idx <= currentStepIndex;
                  return (
                    <div
                      key={step}
                      className={`rounded-md border p-3 ${
                        completed
                          ? 'border-blue-200 bg-blue-50/60'
                          : 'border-slate-200 bg-slate-50/60 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {completed ? (
                          <CheckCircle2 className="h-4 w-4 text-[#2563EB]" />
                        ) : (
                          <Clock className="h-4 w-4 text-slate-400" />
                        )}
                        <span className="text-xs font-semibold capitalize text-[#142B45]">
                          {step.replace(/-/g, ' ')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {Array.isArray(parcel.statusHistory) && parcel.statusHistory.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <h2 className="text-sm font-semibold text-[#142B45]">Activity Log</h2>
              <ul className="mt-3 space-y-2.5">
                {[...parcel.statusHistory].reverse().map((entry, index) => (
                  <li
                    key={`${entry.status}-${index}`}
                    className="flex items-start justify-between gap-4 rounded-md border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                      <div>
                        <span className="font-semibold uppercase text-[#142B45]">
                          {entry.status.replace(/-/g, ' ')}
                        </span>
                        {entry.note && (
                          <p className="mt-0.5 text-slate-600">{entry.note}</p>
                        )}
                      </div>
                    </div>
                    <time className="shrink-0 text-slate-500 tabular-nums">
                      {new Date(entry.timestamp).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </time>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const TrackParcelPage = () => {
  const { isAuthenticated, role } = useAuth();

  if (isAuthenticated && (role === 'admin' || role === 'agent')) {
    return (
      <AdminLayout>
        <TrackParcelContent />
      </AdminLayout>
    );
  }

  if (isAuthenticated) {
    return (
      <CustomerLayout>
        <TrackParcelContent />
      </CustomerLayout>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <NavBar />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <TrackParcelContent />
      </main>
    </div>
  );
};

export default TrackParcelPage;
