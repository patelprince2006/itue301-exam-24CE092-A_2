import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-slate-600">
      <Loader2 className="h-7 w-7 animate-spin text-[#2563EB]" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FA]">
        {content}
      </div>
    );
  }

  return content;
};

export default LoadingSpinner;
