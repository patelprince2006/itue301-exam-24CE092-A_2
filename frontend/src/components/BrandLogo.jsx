export const BrandLogo = ({ light = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-lg ${
          light ? 'bg-white/10 border border-white/15' : 'bg-[#142B45]'
        }`}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M3 7.5L12 3L21 7.5V16.5L12 21L3 16.5V7.5Z"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M3 7.5L12 12L21 7.5"
            stroke="#60A5FA"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M12 12V21"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`text-base font-bold tracking-tight ${
            light ? 'text-white' : 'text-[#142B45]'
          }`}
        >
          SwiftParcel
        </span>
        <span
          className={`text-[10px] font-medium uppercase tracking-wider mt-0.5 ${
            light ? 'text-slate-300' : 'text-slate-500'
          }`}
        >
          Logistics Cloud
        </span>
      </div>
    </div>
  );
};
