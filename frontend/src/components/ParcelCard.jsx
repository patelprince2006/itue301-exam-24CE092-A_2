import { MapPin, Scale, Package, Zap, XCircle } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { TiltCard3D } from './three/TiltCard3D';
import { formatINR } from '../utils/calculateCharge';

/**
 * Presentational ParcelCard component.
 * Receives parcel fields via props and delegates cancellation via onCancel(trackingId).
 */
export const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHubName,
  createdAt,
}) => {
  const isExpress = serviceType === 'express';
  const canCancel = status === 'booked';

  return (
    <TiltCard3D maxTilt={5} className="h-full">
      <article className="glass-panel flex h-full flex-col justify-between rounded-2xl p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-[#142B45]">
                  <Package className="h-4 w-4" />
                </div>
                <span className="font-mono text-sm font-semibold tracking-tight text-[#142B45] tabular-nums">
                  {trackingId}
                </span>
              </div>
              {createdAt && (
                <p className="mt-1.5 text-xs text-slate-500">
                  Booked on{' '}
                  {new Date(createdAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isExpress && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-amber-700">
                  <Zap className="h-3 w-3" />
                  EXPRESS
                </span>
              )}
              <StatusBadge status={status} />
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                Destination
              </dt>
              <dd className="mt-0.5 font-semibold text-[#1E293B]">{destinationCity}</dd>
              {originHubName && (
                <dd className="text-xs text-slate-500">From {originHubName}</dd>
              )}
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Scale className="h-3.5 w-3.5 text-slate-400" />
                Weight &amp; Service
              </dt>
              <dd className="mt-0.5 font-semibold text-[#1E293B] tabular-nums">
                {weightKg} kg
              </dd>
              <dd className="text-xs capitalize text-slate-500">{serviceType} delivery</dd>
            </div>
          </dl>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
          <div>
            <span className="text-xs font-medium text-slate-500">Total Charge</span>
            <p className="text-base font-bold text-[#142B45] tabular-nums">
              {formatINR(charge)}
            </p>
          </div>

          {canCancel && typeof onCancel === 'function' && (
            <button
              type="button"
              onClick={() => onCancel(trackingId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-[#DC2626] transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500/30"
            >
              <XCircle className="h-3.5 w-3.5" />
              Cancel
            </button>
          )}
        </div>
      </article>
    </TiltCard3D>
  );
};

export default ParcelCard;
