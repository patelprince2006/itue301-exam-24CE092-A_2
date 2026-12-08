import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Mail,
  MapPin,
  Package,
  PackageCheck,
  Phone,
  Search,
  ShieldCheck,
  Truck,
  Zap,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { ThemeToggle } from '../components/ThemeToggle';
import { TiltCard3D } from '../components/three/TiltCard3D';
import { AnimatedCounter } from '../components/three/AnimatedCounter';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { getRoleHomePath } from '../utils/rolePaths';
import { fetchHubs, trackParcel } from '../services/parcelService';
import { calculateCharge, formatINR } from '../utils/calculateCharge';

const SERVICES = [
  {
    title: 'Standard Delivery',
    badge: '₹50 + ₹20/kg',
    description:
      'Dependable regional surface transit across verified sorting hubs with transparent server-verified pricing.',
    icon: Package,
    accent: 'from-blue-500/15 to-sky-500/5 border-blue-200/80',
    iconBg: 'bg-blue-50 text-[#2563EB]',
  },
  {
    title: 'Express Delivery',
    badge: '1.5× Priority',
    description:
      'Accelerated corridor dispatch for urgent parcels, automatically prioritized across operational hubs.',
    icon: Zap,
    accent: 'from-amber-500/15 to-orange-500/5 border-amber-200/80',
    iconBg: 'bg-amber-50 text-amber-600',
  },
  {
    title: 'Real-Time Parcel Tracking',
    badge: 'Live Audit Trail',
    description:
      'Every handoff from booking to doorstep delivery is timestamped and accessible instantly by tracking ID.',
    icon: Compass,
    accent: 'from-sky-500/15 to-cyan-500/5 border-sky-200/80',
    iconBg: 'bg-sky-50 text-sky-600',
  },
  {
    title: 'Secure Package Handling',
    badge: 'Atomic Handoffs',
    description:
      'State-guarded agent updates eliminate spreadsheet overwrites and ensure accurate consignment custody.',
    icon: ShieldCheck,
    accent: 'from-emerald-500/15 to-teal-500/5 border-emerald-200/80',
    iconBg: 'bg-emerald-50 text-[#16A34A]',
  },
];

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Book Your Parcel',
    detail:
      'Choose an operational origin hub, enter destination & weight (0.1–30 kg), and lock in live transparent pricing.',
    icon: PackageCheck,
  },
  {
    step: '02',
    title: 'Parcel Collected',
    detail:
      'Your unique SP tracking ID is issued immediately and background SMS dispatch confirmation triggers asynchronously.',
    icon: Building2,
  },
  {
    step: '03',
    title: 'In Transit',
    detail:
      'Field agents scan and advance the consignment cleanly from hub intake into regional linehaul transit.',
    icon: Truck,
  },
  {
    step: '04',
    title: 'Out for Delivery',
    detail:
      'Final-mile courier dispatch begins at the destination city with atomic status verification.',
    icon: MapPin,
  },
  {
    step: '05',
    title: 'Successfully Delivered',
    detail:
      'Recipient handoff is confirmed and the full timestamped milestone timeline is archived.',
    icon: CheckCircle2,
  },
];

const TRACKING_STAGES = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export const LandingPage = () => {
  const { isAuthenticated, role } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  const [hubs, setHubs] = useState([]);
  const [hubCacheHeader, setHubCacheHeader] = useState('');
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [activeJourney, setActiveJourney] = useState(0);

  const [trackInput, setTrackInput] = useState('');
  const [trackResult, setTrackResult] = useState(null);
  const [trackError, setTrackError] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);

  const [estWeight, setEstWeight] = useState(2);
  const [estService, setEstService] = useState('express');

  useEffect(() => {
    let active = true;
    fetchHubs(false)
      .then((res) => {
        if (active) {
          setHubs(res.hubs || []);
          setHubCacheHeader(res.cacheHeader || '');
        }
      })
      .catch(() => {
        // Non-blocking on landing page
      })
      .finally(() => {
        if (active) setLoadingHubs(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const operationalHubsCount = hubs.filter((h) => h.isOperational).length;
  const bookTarget = isAuthenticated && role === 'customer' ? '/book' : '/login';

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    const cleaned = trackInput.trim().toUpperCase();
    if (!cleaned) return;
    setTrackingLoading(true);
    setTrackError('');
    try {
      const res = await trackParcel(cleaned);
      setTrackResult(res.parcel);
    } catch (err) {
      setTrackResult(null);
      setTrackError(
        err.response?.data?.message || `No parcel found with tracking ID ${cleaned}.`
      );
    } finally {
      setTrackingLoading(false);
    }
  };

  const fadeProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.45 },
      };

  const currentStageIdx = trackResult
    ? TRACKING_STAGES.indexOf(trackResult.status)
    : -1;

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#1E293B]">
      {/* Sticky Glass Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#services" className="transition hover:text-[#2563EB]">
              Services
            </a>
            <a href="#how-it-works" className="transition hover:text-[#2563EB]">
              How It Works
            </a>
            <a href="#hubs" className="transition hover:text-[#2563EB]">
              Hub Network
            </a>
            <a href="#tracking" className="transition hover:text-[#2563EB]">
              Track Shipment
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {isAuthenticated ? (
              <Link
                to={getRoleHomePath(role)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B45] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1e3d61]"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#081426] via-[#102542] to-[#142B45] py-16 text-white sm:py-20 lg:py-24">
        {/* Subtle Ambient Glows */}
        <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-sky-200 backdrop-blur-md">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              Next-Generation Regional Courier Cloud
            </div>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Deliver Faster.{' '}
              <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
                Track Smarter.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              SwiftParcel unifies online parcel booking, automated server-side fare
              calculation, cached regional hub routing, and conflict-free delivery updates
              into one high-reliability logistics platform.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={bookTarget}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:-translate-y-0.5 hover:bg-blue-500"
              >
                <PackageCheck className="h-4 w-4" />
                Book a Parcel
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#tracking"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <Search className="h-4 w-4" />
                Track Shipment
              </a>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Standard Base
                </p>
                <p className="mt-1 text-xl font-bold text-white tabular-nums">₹50 + ₹20/kg</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Express Tier
                </p>
                <p className="mt-1 text-xl font-bold text-amber-300 tabular-nums">1.5× Priority</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Active Hubs
                </p>
                <p className="mt-1 text-xl font-bold text-sky-300 tabular-nums">
                  {loadingHubs ? '—' : operationalHubsCount}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Instant Fare Estimator Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <TiltCard3D maxTilt={4}>
              <div className="glass-dark rounded-2xl p-6 shadow-2xl sm:p-7">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-300">
                      Instant Fare Estimator
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-white">
                      Transparent Courier Pricing
                    </h2>
                  </div>
                  <Package className="h-6 w-6 text-sky-300" />
                </div>

                <div className="mt-5 space-y-5">
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium text-slate-300">
                      <span>Parcel Weight</span>
                      <span className="font-mono text-sm font-bold text-white tabular-nums">
                        {estWeight} kg
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="30"
                      step="0.5"
                      value={estWeight}
                      onChange={(e) => setEstWeight(Number(e.target.value))}
                      className="mt-2 w-full accent-[#38BDF8]"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
                      <span>0.5 kg</span>
                      <span>15 kg</span>
                      <span>30 kg</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setEstService('standard')}
                      className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                        estService === 'standard'
                          ? 'border-sky-400 bg-sky-500/20 text-white'
                          : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <p className="text-xs font-bold">Standard</p>
                      <p className="mt-0.5 text-[11px] text-slate-300">₹50 + ₹20/kg</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEstService('express')}
                      className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                        estService === 'express'
                          ? 'border-amber-400 bg-amber-500/20 text-white'
                          : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <p className="flex items-center gap-1 text-xs font-bold">
                        <Zap className="h-3.5 w-3.5 text-amber-300" />
                        Express
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-300">1.5× Priority</p>
                    </button>
                  </div>

                  <div className="flex items-baseline justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3.5">
                    <span className="text-xs font-medium text-slate-300">
                      Estimated Charge
                    </span>
                    <span className="text-2xl font-bold text-white tabular-nums">
                      {formatINR(calculateCharge(estWeight, estService))}
                    </span>
                  </div>

                  <Link
                    to={bookTarget}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                  >
                    Book This Shipment
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </TiltCard3D>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div {...fadeProps} className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            Core Capabilities
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142B45]">
            Engineered for regional courier velocity
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Every parcel flows through validated hubs with deterministic pricing and zero
            spreadsheet ambiguity.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <TiltCard3D
                key={service.title}
                className={`rounded-2xl border bg-gradient-to-br p-6 shadow-sm ${service.accent} bg-white`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${service.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-slate-200 bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#142B45]">
                    {service.badge}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-bold text-[#142B45]">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {service.description}
                </p>
              </TiltCard3D>
            );
          })}
        </div>
      </section>

      {/* How It Works – 5-Stage 3D Journey */}
      <section id="how-it-works" className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeProps} className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
                End-to-End Lifecycle
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142B45]">
                How SwiftParcel Moves Every Shipment
              </h2>
            </div>
            <p className="text-sm text-slate-500">
              Select any stage below to inspect the operational workflow.
            </p>
          </motion.div>

          <div className="mt-10 grid gap-4 md:grid-cols-5">
            {JOURNEY_STEPS.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = activeJourney === idx;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveJourney(idx)}
                  className={`group relative rounded-2xl border p-5 text-left transition duration-200 ${
                    isSelected
                      ? 'border-[#2563EB] bg-gradient-to-br from-[#142B45] to-[#1E3A5F] text-white shadow-lg shadow-blue-900/15 -translate-y-1'
                      : 'border-slate-200 bg-[#F8FAFC] text-[#1E293B] hover:border-blue-300 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono text-xs font-bold ${
                        isSelected ? 'text-sky-300' : 'text-[#2563EB]'
                      }`}
                    >
                      STEP {item.step}
                    </span>
                    <Icon
                      className={`h-5 w-5 ${
                        isSelected ? 'text-amber-300' : 'text-slate-400 group-hover:text-[#2563EB]'
                      }`}
                    />
                  </div>
                  <h3 className="mt-3 text-sm font-bold">{item.title}</h3>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      isSelected ? 'text-slate-200' : 'text-slate-500'
                    }`}
                  >
                    {item.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Statistics & Hub Directory Section */}
      <section id="hubs" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div {...fadeProps} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Live Regional Infrastructure
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#142B45]">
              Verified Hub Network &amp; System Metrics
            </h2>
          </div>
          {hubCacheHeader && (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-2xs">
              Hub API Cache: <strong className="text-[#142B45]">{hubCacheHeader}</strong>
            </span>
          )}
        </motion.div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <TiltCard3D className="glass-panel rounded-2xl p-6 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Registered Hubs
            </p>
            <p className="mt-3 text-3xl font-bold text-[#142B45]">
              <AnimatedCounter value={hubs.length} />
            </p>
            <p className="mt-1 text-xs text-slate-500">Live from MongoDB Hub collection</p>
          </TiltCard3D>

          <TiltCard3D className="glass-panel rounded-2xl p-6 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Operational Hubs
            </p>
            <p className="mt-3 text-3xl font-bold text-[#16A34A]">
              <AnimatedCounter value={operationalHubsCount} />
            </p>
            <p className="mt-1 text-xs text-slate-500">Active dispatch origin terminals</p>
          </TiltCard3D>

          <TiltCard3D className="glass-panel rounded-2xl p-6 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Base Standard Charge
            </p>
            <p className="mt-3 text-3xl font-bold text-[#2563EB]">
              <AnimatedCounter value={50} prefix="₹" />
            </p>
            <p className="mt-1 text-xs text-slate-500">Plus ₹20 per kg (1.5× Express)</p>
          </TiltCard3D>

          <TiltCard3D className="glass-panel rounded-2xl p-6 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Max Parcel Weight
            </p>
            <p className="mt-3 text-3xl font-bold text-[#142B45]">
              <AnimatedCounter value={30} suffix=" kg" />
            </p>
            <p className="mt-1 text-xs text-slate-500">Minimum 0.1 kg per consignment</p>
          </TiltCard3D>
        </div>

        {/* Live Hub Cards */}
        {!loadingHubs && hubs.length > 0 && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hubs.map((hub) => (
              <div
                key={hub._id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-blue-200"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-[#142B45]">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#142B45]">{hub.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {hub.city} · {hub.pincode}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    hub.isOperational
                      ? 'border-emerald-200 bg-emerald-50 text-[#16A34A]'
                      : 'border-slate-200 bg-slate-100 text-slate-600'
                  }`}
                >
                  {hub.isOperational ? 'Operational' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Interactive Tracking Section */}
      <section id="tracking" className="bg-[#0B192C] py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="glass-dark rounded-2xl p-6 shadow-2xl sm:p-10">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-sky-300">
                Real-Time Shipment Lookup
              </p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Track Any SwiftParcel Consignment
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Connected directly to the live MongoDB parcel status API.
              </p>
            </div>

            <form
              onSubmit={handleTrackSubmit}
              className="mt-6 flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  placeholder="Enter Tracking ID (e.g. SP1765180000102)"
                  className="w-full rounded-xl border border-white/20 bg-white/10 py-3 pl-10 pr-4 font-mono text-sm uppercase text-white placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 focus:border-sky-400 focus:bg-white/15 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={trackingLoading}
                className="rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
              >
                {trackingLoading ? 'Tracking...' : 'Track Now'}
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
              <span>Sample seeded ID:</span>
              <button
                type="button"
                onClick={() => setTrackInput('SP1765180000102')}
                className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-sky-300 hover:bg-white/10"
              >
                SP1765180000102
              </button>
              <Link to="/track" className="text-sky-300 underline hover:text-sky-200">
                Open full tracking page →
              </Link>
            </div>

            {trackError && (
              <div className="mt-6 rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-200">
                {trackError}
              </div>
            )}

            {trackResult && (
              <div className="mt-6 rounded-xl border border-white/15 bg-white p-6 text-[#1E293B] shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="font-mono text-base font-bold text-[#142B45]">
                      {trackResult.trackingId}
                    </p>
                    <p className="text-xs text-slate-500">
                      {trackResult.originHubId?.name} ({trackResult.originHubId?.city}) →{' '}
                      {trackResult.destinationCity}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#142B45] tabular-nums">
                      {formatINR(trackResult.charge)}
                    </span>
                    <StatusBadge status={trackResult.status} />
                  </div>
                </div>

                {trackResult.status !== 'cancelled' && (
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-4">
                    {TRACKING_STAGES.map((stage, i) => {
                      const done = i <= currentStageIdx;
                      return (
                        <div
                          key={stage}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold capitalize ${
                            done
                              ? 'border-blue-200 bg-blue-50 text-[#142B45]'
                              : 'border-slate-200 bg-slate-50 text-slate-400'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2563EB]" />
                          ) : (
                            <Clock className="h-4 w-4 shrink-0" />
                          )}
                          {stage.replace(/-/g, ' ')}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="md:col-span-2">
            <BrandLogo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
              SwiftParcel – Courier Booking &amp; Tracking System. Reliable regional
              logistics backed by JWT security, MongoDB validation, node-cache hub
              acceleration, and event-driven processing.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B45]">
              Navigation
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/login" className="hover:text-[#2563EB]">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#2563EB]">
                  Register Customer
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-[#2563EB]">
                  Track Shipment
                </Link>
              </li>
              <li>
                <a href="#hubs" className="hover:text-[#2563EB]">
                  Regional Hubs
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B45]">
              Operations Desk
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-400" />
                support@swiftparcel.dev
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400" />
                +91 79 4000 5500
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400" />
                Ahmedabad Central Hub, 380001
              </li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl border-t border-slate-100 px-4 pt-6 text-xs text-slate-500 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} SwiftParcel Logistics Cloud. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
