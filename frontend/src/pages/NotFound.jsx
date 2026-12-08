import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';

export const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] px-4 text-center">
      <BrandLogo />
      <div className="mt-8 max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
          <Compass className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#142B45]">404 — Page Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The route you requested does not exist or you may need to sign in first.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to SwiftParcel
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
