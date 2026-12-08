import { Component, lazy, Suspense, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Box, MapPin, ShieldCheck, Zap } from 'lucide-react';

const LazyHeroScene3D = lazy(() => import('./HeroScene3D'));

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const detectWebGL = () => {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
};

const FallbackCss3DScene = () => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#0F2744] via-[#142B45] to-[#0A192F] p-6">
    <div className="css-3d-cube-float relative flex h-40 w-40 items-center justify-center rounded-2xl border border-blue-400/40 bg-gradient-to-br from-[#1E3A5F] to-[#0F172A] shadow-2xl">
      <Box className="h-16 w-16 text-sky-300" />
      <span className="absolute -right-3 -top-3 rounded-full bg-orange-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow">
        Express
      </span>
    </div>
    <div className="mt-6 grid w-full max-w-xs grid-cols-2 gap-3 text-xs text-slate-200">
      <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
        <MapPin className="h-4 w-4 text-sky-400" />
        <span>Live Hub Routing</span>
      </div>
      <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
        <ShieldCheck className="h-4 w-4 text-emerald-400" />
        <span>Atomic Updates</span>
      </div>
    </div>
  </div>
);

export const HeroSceneWrapper = () => {
  const prefersReducedMotion = useReducedMotion();
  const [webglReady] = useState(() => detectWebGL());

  if (prefersReducedMotion || !webglReady) {
    return <FallbackCss3DScene />;
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#0D213A]/90 via-[#142B45]/85 to-[#091526]/95 shadow-2xl">
      <div className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-slate-900/65 px-3 py-1 text-[11px] font-medium text-sky-200 backdrop-blur-md">
        <Zap className="h-3.5 w-3.5 text-amber-400" />
        Interactive 3D Hub Network · Drag to Rotate
      </div>

      <WebGLErrorBoundary fallback={<FallbackCss3DScene />}>
        <Suspense fallback={<FallbackCss3DScene />}>
          <LazyHeroScene3D />
        </Suspense>
      </WebGLErrorBoundary>
    </div>
  );
};

export default HeroSceneWrapper;
