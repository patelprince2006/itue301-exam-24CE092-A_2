export const SkeletonCard = ({ rows = 3 }) => (
  <div className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1E34]">
    <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-700" />
    <div className="mt-4 space-y-2.5">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="h-3 rounded bg-slate-100 dark:bg-slate-800" />
      ))}
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <SkeletonCard key={i} rows={2} />
      ))}
    </div>
    <SkeletonCard rows={5} />
  </div>
);

export default DashboardSkeleton;
