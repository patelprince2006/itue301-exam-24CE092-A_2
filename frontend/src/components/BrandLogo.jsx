import logoImg from '../assets/logo.png';

export const BrandLogo = ({ light = false, size = 'md' }) => {
  const heightClass = size === 'lg' ? 'h-12' : 'h-10';

  return (
    <div
      className={`inline-flex items-center select-none ${
        light ? 'rounded-lg bg-white px-3 py-1.5 shadow-xs' : ''
      }`}
    >
      <img
        src={logoImg}
        alt="SwiftParcel — Ship Fast. Deliver Happy."
        className={`${heightClass} w-auto object-contain`}
      />
    </div>
  );
};

export default BrandLogo;
