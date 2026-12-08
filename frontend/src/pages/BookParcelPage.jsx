import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  MapPin,
  PackageCheck,
  Scale,
  Zap,
} from 'lucide-react';
import { CustomerLayout } from '../layouts/CustomerLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useNotification } from '../hooks/useNotification';
import { bookParcel, fetchHubs } from '../services/parcelService';
import { calculateCharge, formatINR } from '../utils/calculateCharge';
import { REGEX, VALIDATION_MESSAGES } from '../utils/validators';

export const BookParcelPage = () => {
  const { notifySuccess, notifyError } = useNotification();

  const [hubs, setHubs] = useState([]);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [hubError, setHubError] = useState('');

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [bookedResult, setBookedResult] = useState(null);

  useEffect(() => {
    let active = true;
    const loadOperationalHubs = async () => {
      try {
        const res = await fetchHubs(true);
        if (active) {
          const list = res.hubs || [];
          setHubs(list);
          if (list.length > 0) {
            setOriginHubId(list[0]._id);
          }
        }
      } catch {
        if (active) {
          setHubError('Unable to load operational hubs. Please refresh the page.');
        }
      } finally {
        if (active) setLoadingHubs(false);
      }
    };
    loadOperationalHubs();
    return () => {
      active = false;
    };
  }, []);

  const numericWeight = Number(weightKg);
  const isValidWeight = !Number.isNaN(numericWeight) && numericWeight >= 0.1;
  const standardEstimate = isValidWeight ? calculateCharge(numericWeight, 'standard') : 0;
  const expressEstimate = isValidWeight ? calculateCharge(numericWeight, 'express') : 0;
  const liveEstimate =
    serviceType === 'express' ? expressEstimate : standardEstimate;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!originHubId) {
      notifyError('Please select an operational origin hub.');
      return;
    }
    if (!REGEX.CITY.test(destinationCity.trim())) {
      notifyError(VALIDATION_MESSAGES.CITY);
      return;
    }
    if (!isValidWeight || numericWeight > 30) {
      notifyError('Parcel weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookParcel({
        originHubId,
        destinationCity: destinationCity.trim(),
        weightKg: numericWeight,
        serviceType,
      });
      setBookedResult(res.parcel);
      notifySuccess(`Parcel booked! Tracking ID: ${res.parcel.trackingId}`);
      setDestinationCity('');
      setWeightKg('2');
      setServiceType('standard');
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Unable to book parcel. Please try again.';
      notifyError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CustomerLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#142B45]">
            Book a Parcel
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Select an operational dispatch hub, destination city, weight, and delivery tier.
          </p>
        </div>

        {bookedResult && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#16A34A]" />
                <div>
                  <h2 className="text-base font-semibold text-[#142B45]">
                    Booking Confirmed
                  </h2>
                  <p className="mt-1 text-sm text-slate-700">
                    Tracking ID:{' '}
                    <span className="font-mono font-bold text-[#142B45]">
                      {bookedResult.trackingId}
                    </span>{' '}
                    · Final Charge:{' '}
                    <span className="font-bold text-[#142B45] tabular-nums">
                      {formatINR(bookedResult.charge)}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex gap-2.5">
                <Link
                  to={`/track/${bookedResult.trackingId}`}
                  className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Track Shipment
                </Link>
                <Link
                  to="/my-parcels"
                  className="rounded-md bg-[#142B45] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1d3b5e]"
                >
                  Go to My Parcels
                </Link>
              </div>
            </div>
          </div>
        )}

        {loadingHubs ? (
          <LoadingSpinner label="Loading operational hubs..." />
        ) : hubError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-[#DC2626]">
            {hubError}
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Booking Form */}
            <form
              onSubmit={handleSubmit}
              className="glass-panel space-y-6 rounded-2xl p-6 shadow-sm lg:col-span-7"
            >
              <div>
                <label
                  htmlFor="origin-hub"
                  className="flex items-center gap-2 text-sm font-medium text-[#1E293B]"
                >
                  <Building2 className="h-4 w-4 text-slate-400" />
                  Origin Hub
                </label>
                <select
                  id="origin-hub"
                  value={originHubId}
                  onChange={(e) => setOriginHubId(e.target.value)}
                  required
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#1E293B] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {hubs.length === 0 && (
                    <option value="">No operational hubs available</option>
                  )}
                  {hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} — {hub.city} ({hub.pincode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="destination-city"
                    className="flex items-center gap-2 text-sm font-medium text-[#1E293B]"
                  >
                    <MapPin className="h-4 w-4 text-slate-400" />
                    Destination City
                  </label>
                  <input
                    id="destination-city"
                    type="text"
                    required
                    value={destinationCity}
                    onChange={(e) => setDestinationCity(e.target.value)}
                    placeholder="e.g. Bengaluru"
                    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm text-[#1E293B] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="parcel-weight"
                    className="flex items-center gap-2 text-sm font-medium text-[#1E293B]"
                  >
                    <Scale className="h-4 w-4 text-slate-400" />
                    Parcel Weight (kg)
                  </label>
                  <input
                    id="parcel-weight"
                    type="number"
                    min="0.1"
                    max="30"
                    step="0.1"
                    required
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm text-[#1E293B] tabular-nums focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <p className="mt-1 text-xs text-slate-500">Allowed weight: 0.1 kg – 30 kg</p>
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-[#1E293B]">
                  Service Tier
                </span>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setServiceType('standard')}
                    className={`flex flex-col rounded-lg border p-4 text-left transition ${
                      serviceType === 'standard'
                        ? 'border-[#2563EB] bg-blue-50/50 ring-1 ring-[#2563EB]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#142B45]">
                        Standard Delivery
                      </span>
                      <span className="text-sm font-bold text-[#142B45] tabular-nums">
                        {formatINR(standardEstimate)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Reliable regional surface transit (₹50 base + ₹20/kg).
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setServiceType('express')}
                    className={`flex flex-col rounded-lg border p-4 text-left transition ${
                      serviceType === 'express'
                        ? 'border-[#2563EB] bg-blue-50/50 ring-1 ring-[#2563EB]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#142B45]">
                        <Zap className="h-4 w-4 text-[#F59E0B]" />
                        Express Delivery
                      </span>
                      <span className="text-sm font-bold text-[#142B45] tabular-nums">
                        {formatINR(expressEstimate)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Priority air &amp; linehaul dispatch (1.5× standard rate).
                    </p>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || hubs.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <PackageCheck className="h-4 w-4" />
                <span>{submitting ? 'Confirming Booking...' : 'Confirm & Book Parcel'}</span>
              </button>
            </form>

            {/* Live Fare Summary Card */}
            <aside className="glass-panel h-fit rounded-2xl p-6 shadow-sm lg:col-span-5">
              <h2 className="text-base font-semibold text-[#142B45]">
                Live Fare Estimate
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Final billing is verified server-side upon submission.
              </p>

              <dl className="mt-5 space-y-3 border-y border-slate-100 py-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600">Base handling charge</dt>
                  <dd className="font-medium text-[#1E293B] tabular-nums">₹50</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">
                    Weight charge ({isValidWeight ? numericWeight : 0} kg × ₹20)
                  </dt>
                  <dd className="font-medium text-[#1E293B] tabular-nums">
                    {formatINR(isValidWeight ? Math.round(numericWeight * 20) : 0)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Service multiplier</dt>
                  <dd className="font-medium text-[#1E293B]">
                    {serviceType === 'express' ? '1.5× (Express)' : '1.0× (Standard)'}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-sm font-semibold text-[#1E293B]">
                  Estimated Total
                </span>
                <span className="text-2xl font-bold text-[#142B45] tabular-nums">
                  {formatINR(liveEstimate)}
                </span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};

export default BookParcelPage;
