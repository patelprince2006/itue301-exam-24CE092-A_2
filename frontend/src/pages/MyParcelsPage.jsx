import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Filter, PackagePlus, RefreshCw } from 'lucide-react';
import { CustomerLayout } from '../layouts/CustomerLayout';
import { ParcelCard } from '../components/ParcelCard';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useNotification } from '../hooks/useNotification';
import { cancelParcel, fetchMyParcels } from '../services/parcelService';

const STATUS_FILTERS = [
  { value: 'All', label: 'All Statuses' },
  { value: 'booked', label: 'Booked' },
  { value: 'in-transit', label: 'In Transit' },
  { value: 'out-for-delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const MyParcelsPage = () => {
  const { notifySuccess, notifyError } = useNotification();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadParcels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchMyParcels();
      setParcels(res.parcels || []);
    } catch {
      setError('Unable to load your parcels. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchMyParcels()
      .then((res) => {
        if (active) {
          setParcels(res.parcels || []);
          setError('');
        }
      })
      .catch(() => {
        if (active) setError('Unable to load your parcels. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Client-side filter without triggering additional API calls
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const handleRequestCancel = (trackingId) => {
    const matched = parcels.find((p) => p.trackingId === trackingId);
    if (matched) {
      setCancelTarget(matched);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await cancelParcel(cancelTarget._id);
      const updatedParcel = res.parcel;
      setParcels((prev) =>
        prev.map((item) =>
          item._id === cancelTarget._id
            ? { ...item, ...updatedParcel, status: 'cancelled' }
            : item
        )
      );
      notifySuccess(`Parcel ${cancelTarget.trackingId} has been cancelled.`);
      setCancelTarget(null);
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Unable to cancel this parcel.';
      notifyError(msg);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <CustomerLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#142B45]">
              My Parcels
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review your shipment history, filter by status, or cancel booked parcels.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5">
              <Filter className="h-4 w-4 text-slate-400" />
              <label htmlFor="status-filter" className="sr-only">
                Filter by status
              </label>
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent text-sm font-medium text-[#1E293B] focus:outline-none"
              >
                {STATUS_FILTERS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <Link
              to="/book"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <PackagePlus className="h-4 w-4" />
              Book Parcel
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Fetching your parcels..." />
        ) : error ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-red-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-[#DC2626]">{error}</p>
            <button
              type="button"
              onClick={loadParcels}
              className="mt-4 inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        ) : filteredParcels.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
            <p className="text-base font-semibold text-[#142B45]">
              {statusFilter === 'All'
                ? 'You have no booked parcels yet'
                : `No parcels with "${statusFilter}" status`}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {statusFilter === 'All'
                ? 'Book your first shipment to get started.'
                : 'Try selecting another status filter or book a new parcel.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredParcels.map((parcel) => (
              <ParcelCard
                key={parcel._id}
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                originHubName={parcel.originHubId?.city}
                createdAt={parcel.createdAt}
                onCancel={handleRequestCancel}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Parcel Booking"
        message={`Are you sure you want to cancel parcel ${cancelTarget?.trackingId} bound for ${cancelTarget?.destinationCity}? This action cannot be undone.`}
        confirmLabel="Yes, Cancel Parcel"
        cancelLabel="Keep Booking"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => !cancelling && setCancelTarget(null)}
      />
    </CustomerLayout>
  );
};

export default MyParcelsPage;
