import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PackagePlus,
  Boxes,
  SearchCheck,
  Truck,
  Building2,
  ClipboardList,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const NAV_ITEMS = {
  customer: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/book', label: 'Book Parcel', icon: PackagePlus },
    { to: '/my-parcels', label: 'My Parcels', icon: Boxes },
    { to: '/track', label: 'Track Parcel', icon: SearchCheck },
  ],
  agent: [
    { to: '/agent', label: 'Agent Dispatch Panel', icon: Truck },
    { to: '/track', label: 'Track Parcel', icon: SearchCheck },
  ],
  admin: [
    { to: '/admin', label: 'Operations Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/parcels', label: 'All Parcels', icon: ClipboardList },
    { to: '/admin/hubs', label: 'Hub Management', icon: Building2 },
    { to: '/admin/users', label: 'Accounts & Agents', icon: Users },
    { to: '/track', label: 'Track Parcel', icon: SearchCheck },
  ],
};

export const Sidebar = ({ open, onClose }) => {
  const { role } = useAuth();
  const links = NAV_ITEMS[role] || [];

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-[#142B45] text-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5 lg:hidden">
          <span className="text-sm font-semibold tracking-wide text-white uppercase">
            Navigation
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Primary Sidebar">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {role === 'admin'
              ? 'Administration'
              : role === 'agent'
              ? 'Field Operations'
              : 'Customer Portal'}
          </p>

          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 text-xs text-slate-400">
          <p className="font-medium text-slate-200">SwiftParcel Network</p>
          <p className="mt-0.5">Regional Courier Platform</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
