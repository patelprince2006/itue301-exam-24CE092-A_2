import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, PackageCheck, Search, ShieldCheck, Truck } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { ThemeToggle } from '../components/ThemeToggle';
import { getRoleHomePath } from '../utils/rolePaths';
import { useAuth } from '../hooks/useAuth';
import { useNotification } from '../hooks/useNotification';
import { loginUser } from '../services/authService';
import { REGEX, VALIDATION_MESSAGES } from '../utils/validators';

export const LoginPage = () => {
  const { isAuthenticated, role, login } = useAuth();
  const { notifySuccess, notifyError } = useNotification();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [quickTrackId, setQuickTrackId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && role) {
      navigate(getRoleHomePath(role), { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    if (!REGEX.EMAIL.test(email.trim())) {
      setError(VALIDATION_MESSAGES.EMAIL);
      return;
    }

    setSubmitting(true);
    try {
      const data = await loginUser({ email: email.trim(), password });
      login(data.user, data.token);
      notifySuccess(`Welcome back, ${data.user.name}.`);
      navigate(getRoleHomePath(data.user.role), { replace: true });
    } catch (err) {
      const msg = !err.response
        ? 'Cannot reach the backend server (port 5000). Ensure the backend is running.'
        : err.response?.data?.message || 'Unable to sign in. Check your credentials.';
      setError(msg);
      notifyError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickTrack = (e) => {
    e.preventDefault();
    const cleaned = quickTrackId.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/track/${encodeURIComponent(cleaned)}`);
  };

  const fillDemoAccount = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password@123');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#081426] via-[#0F2440] to-[#142B45] lg:grid lg:grid-cols-12">
      {/* Left Enterprise Overview Panel */}
      <div className="relative flex flex-col justify-between overflow-hidden px-6 py-10 text-white sm:px-12 lg:col-span-6 lg:px-14 lg:py-12">
        <div className="pointer-events-none absolute -left-20 top-20 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <Link to="/">
              <BrandLogo light />
            </Link>
            <Link
              to="/"
              className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-sky-200 backdrop-blur-md hover:bg-white/20"
            >
              ← 3D Home
            </Link>
          </div>

          <div className="mt-12 max-w-lg">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-300">
              Regional Courier Operations Platform
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Centralized parcel booking, dispatch, and real-time tracking.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              SwiftParcel replaces manual call-desk bookings and spreadsheets with automated
              fare calculation, conflict-safe agent updates, and hub-level visibility.
            </p>
          </div>

          <div className="mt-10 grid max-w-lg gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <PackageCheck className="h-5 w-5 text-blue-300" />
              <p className="mt-2.5 text-sm font-semibold">Instant Rates</p>
              <p className="mt-1 text-xs text-slate-300">
                Standard &amp; Express charges calculated transparently.
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <Truck className="h-5 w-5 text-blue-300" />
              <p className="mt-2.5 text-sm font-semibold">Safe Dispatch</p>
              <p className="mt-1 text-xs text-slate-300">
                Atomic status transitions prevent agent overwrites.
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <ShieldCheck className="h-5 w-5 text-blue-300" />
              <p className="mt-2.5 text-sm font-semibold">Role Security</p>
              <p className="mt-1 text-xs text-slate-300">
                Dedicated Customer, Agent, and Admin workspaces.
              </p>
            </div>
          </div>
        </div>

        {/* Public Quick Track Bar */}
        <div className="mt-12 max-w-lg rounded-lg border border-white/15 bg-white/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Track a Shipment Without Signing In
          </p>
          <form onSubmit={handleQuickTrack} className="mt-3 flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={quickTrackId}
                onChange={(e) => setQuickTrackId(e.target.value)}
                placeholder="Enter Tracking ID (e.g. SP-20261208-A1B2C3)"
                className="w-full rounded-md border border-white/20 bg-white/10 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-blue-400 focus:bg-white/15 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-md bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
            >
              Track
            </button>
          </form>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex flex-col justify-center bg-[#F5F7FA]/95 px-6 py-12 dark:bg-[#071120] sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mb-4 flex justify-end lg:mx-auto lg:w-full lg:max-w-md">
          <ThemeToggle />
        </div>
        <div className="glass-panel mx-auto w-full max-w-md rounded-2xl p-8 shadow-xl shadow-slate-900/5">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#142B45]">
              Sign in to SwiftParcel
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Enter your account credentials to access your courier workspace.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#DC2626]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-[#1E293B]"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-md border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-[#1E293B] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-[#1E293B]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-md border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-[#1E293B] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New customer?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#2563EB] hover:underline"
            >
              Create a customer account
            </Link>
          </p>

          {/* Development Demo Account Selector */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Development Quick Fill (Local Testing Only)
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemoAccount('customer@swiftparcel.dev')}
                className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-[#2563EB]"
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('agent@swiftparcel.dev')}
                className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-[#2563EB]"
              >
                Agent
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('admin@swiftparcel.dev')}
                className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-[#2563EB]"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
