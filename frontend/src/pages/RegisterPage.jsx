import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, Phone, User } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { ThemeToggle } from '../components/ThemeToggle';
import { getRoleHomePath } from '../utils/rolePaths';
import { useAuth } from '../hooks/useAuth';
import { useNotification } from '../hooks/useNotification';
import { registerUser } from '../services/authService';
import { REGEX, VALIDATION_MESSAGES } from '../utils/validators';

export const RegisterPage = () => {
  const { isAuthenticated, role, login } = useAuth();
  const { notifySuccess, notifyError } = useNotification();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && role) {
      navigate(getRoleHomePath(role), { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    if (!REGEX.NAME.test(form.name.trim())) {
      return VALIDATION_MESSAGES.NAME;
    }
    if (!REGEX.EMAIL.test(form.email.trim())) {
      return VALIDATION_MESSAGES.EMAIL;
    }
    if (!REGEX.PHONE.test(form.phone.trim())) {
      return VALIDATION_MESSAGES.PHONE;
    }
    if (!REGEX.PASSWORD.test(form.password)) {
      return VALIDATION_MESSAGES.PASSWORD;
    }
    if (form.password !== form.confirmPassword) {
      return 'Passwords do not match.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const data = await registerUser({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      login(data.user, data.token);
      notifySuccess('Account created successfully. Welcome to SwiftParcel!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = !err.response
        ? 'Cannot reach the backend server (port 5000). Ensure the backend is running.'
        : err.response?.data?.message || 'Registration failed. Please check your details.';
      setError(msg);
      notifyError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#EEF2F7] via-[#F8FAFC] to-[#E2E8F0] px-4 py-10 dark:from-[#060F1D] dark:via-[#081426] dark:to-[#0B192C]">
      <div className="mb-8 flex w-full max-w-md items-center justify-between gap-4">
        <Link to="/">
          <BrandLogo />
        </Link>
        <ThemeToggle />
      </div>

      <div className="glass-panel w-full max-w-md rounded-2xl p-8 shadow-xl shadow-slate-900/5">
        <h1 className="text-2xl font-bold tracking-tight text-[#142B45]">
          Create Customer Account
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Book shipments online, preview live pricing, and track parcels end-to-end.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#DC2626]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium text-[#1E293B]">
              Full Name
            </label>
            <div className="relative mt-1">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-name"
                name="name"
                type="text"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Aarav Sharma"
                className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-3 text-sm text-[#1E293B] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-[#1E293B]">
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-email"
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-3 text-sm text-[#1E293B] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-sm font-medium text-[#1E293B]">
              Phone Number
            </label>
            <div className="relative mt-1">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                required
                value={form.phone}
                onChange={handleChange}
                placeholder="+91 9876543210"
                className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-3 text-sm text-[#1E293B] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-[#1E293B]">
              Password
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-password"
                name="password"
                type="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Min 8 chars (A-z, 0-9, symbol)"
                className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-3 text-sm text-[#1E293B] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#1E293B]">
              Confirm Password
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-confirm"
                name="confirmPassword"
                type="password"
                required
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-3 text-sm text-[#1E293B] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:opacity-60"
          >
            <span>{submitting ? 'Creating account...' : 'Register Account'}</span>
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
