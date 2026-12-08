import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Search, User as UserIcon } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../hooks/useAuth';
import { getRoleHomePath } from '../utils/rolePaths';

export const NavBar = ({ onToggleSidebar }) => {
  const { user, role, isAuthenticated, logout } = useAuth();
  const [trackingQuery, setTrackingQuery] = useState('');
  const navigate = useNavigate();

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    const trimmed = trackingQuery.trim().toUpperCase();
    if (!trimmed) return;
    navigate(`/track/${encodeURIComponent(trimmed)}`);
    setTrackingQuery('');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {isAuthenticated && onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Toggle navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
          <Link to="/" className="shrink-0">
            <BrandLogo />
          </Link>
        </div>

        <form
          onSubmit={handleTrackSubmit}
          className="hidden max-w-xs flex-1 items-center sm:flex md:max-w-sm"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={trackingQuery}
              onChange={(e) => setTrackingQuery(e.target.value)}
              placeholder="Track parcel ID (e.g. SP176518...)"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/90 py-1.5 pl-9 pr-16 text-sm text-[#1E293B] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-[#142B45] px-2.5 py-0.5 text-xs font-semibold text-white hover:bg-[#1d3b5e]"
            >
              Track
            </button>
          </div>
        </form>

        <div className="flex items-center gap-3">
          <Link
            to="/track"
            className="text-sm font-medium text-slate-600 hover:text-[#2563EB] sm:hidden"
          >
            Track
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to={getRoleHomePath(role)}
                className="hidden items-center gap-2.5 rounded-lg border border-slate-200/90 bg-slate-50/80 px-3 py-1.5 transition hover:border-blue-200 md:flex"
              >
                <UserIcon className="h-4 w-4 text-slate-500" />
                <div className="text-left leading-tight">
                  <p className="text-xs font-semibold text-[#1E293B]">{user?.name}</p>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#2563EB]">
                    {role}
                  </p>
                </div>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50/60 hover:text-[#DC2626] focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default NavBar;
