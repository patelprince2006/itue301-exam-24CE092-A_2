import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Line, OrbitControls, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const HUB_COORDS = [
  [-1.9, 0.7, 0.6],
  [1.8, 0.9, -0.5],
  [1.5, -0.8, 0.8],
  [-1.6, -0.9, -0.7],
  [0.1, 1.5, -0.9],
];

const createArcPoints = (start, end) => {
  const s = new THREE.Vector3(...start);
  const e = new THREE.Vector3(...end);
  const mid = s.clone().add(e).multiplyScalar(0.5);
  mid.y += 0.65;
  mid.z += 0.35;
  const curve = new THREE.QuadraticBezierCurve3(s, mid, e);
  return curve.getPoints(28).map((p) => [p.x, p.y, p.z]);
};

const ARCS = [
  createArcPoints(HUB_COORDS[0], HUB_COORDS[1]),
  createArcPoints(HUB_COORDS[1], HUB_COORDS[2]),
  createArcPoints(HUB_COORDS[2], HUB_COORDS[3]),
  createArcPoints(HUB_COORDS[3], HUB_COORDS[0]),
  createArcPoints(HUB_COORDS[0], HUB_COORDS[4]),
];

const CentralParcelRig = () => {
  const groupRef = useRef(null);
  const ringRef = useRef(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.28;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.6) * 0.08;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.35;
    }
  });

  return (
    <group>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.45}>
        <group ref={groupRef}>
          {/* Main Stylized Courier Parcel Box */}
          <RoundedBox args={[1.35, 1.15, 1.35]} radius={0.09} smoothness={4}>
            <meshStandardMaterial
              color="#1E3A5F"
              metalness={0.35}
              roughness={0.28}
            />
          </RoundedBox>

          {/* Express Ribbon Band */}
          <RoundedBox args={[1.39, 0.22, 1.39]} radius={0.03} smoothness={2}>
            <meshStandardMaterial
              color="#2563EB"
              emissive="#1D4ED8"
              emissiveIntensity={0.55}
              metalness={0.4}
              roughness={0.2}
            />
          </RoundedBox>

          {/* Top Sealing Accent Strip */}
          <RoundedBox args={[0.28, 1.19, 1.39]} radius={0.03} smoothness={2}>
            <meshStandardMaterial
              color="#F97316"
              emissive="#EA580C"
              emissiveIntensity={0.45}
              metalness={0.3}
              roughness={0.25}
            />
          </RoundedBox>

          {/* Glowing Shipping Label Plaque */}
          <mesh position={[0, 0.15, 0.69]}>
            <planeGeometry args={[0.62, 0.38]} />
            <meshStandardMaterial
              color="#E0F2FE"
              emissive="#38BDF8"
              emissiveIntensity={0.5}
              roughness={0.2}
            />
          </mesh>
        </group>
      </Float>

      {/* Orbital Logistics Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.25, 0]}>
        <torusGeometry args={[2.15, 0.018, 16, 100]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#38BDF8"
          emissiveIntensity={0.9}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Glowing Route Lines & Regional Hub Nodes */}
      {ARCS.map((pts, idx) => (
        <Line
          key={idx}
          points={pts}
          color={idx % 2 === 0 ? '#38BDF8' : '#FB923C'}
          lineWidth={1.6}
          transparent
          opacity={0.75}
        />
      ))}

      {HUB_COORDS.map((pos, idx) => (
        <Float key={idx} speed={1.8 + idx * 0.2} floatIntensity={0.35}>
          <group position={pos}>
            <mesh>
              <sphereGeometry args={[0.11, 20, 20]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#38BDF8' : '#F97316'}
                emissive={idx % 2 === 0 ? '#0EA5E9' : '#EA580C'}
                emissiveIntensity={1.1}
              />
            </mesh>
            <RoundedBox args={[0.24, 0.24, 0.24]} radius={0.03} position={[0, 0.26, 0]}>
              <meshStandardMaterial
                color="#0F172A"
                metalness={0.4}
                roughness={0.3}
              />
            </RoundedBox>
          </group>
        </Float>
      ))}
    </group>
  );
};

export const HeroScene3D = () => {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.6, 5.1], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[5, 6, 5]} intensity={1.45} color="#FFFFFF" />
      <pointLight position={[-4, -3, 4]} intensity={1.2} color="#38BDF8" />
      <pointLight position={[3, 2, -3]} intensity={0.9} color="#F97316" />

      <CentralParcelRig />

      <Sparkles
        count={42}
        scale={[6.5, 4.5, 4]}
        size={2.1}
        speed={0.35}
        color="#7DD3FC"
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.65}
        maxPolarAngle={Math.PI / 1.65}
        minPolarAngle={Math.PI / 3}
      />
    </Canvas>
  );
};

export default HeroScene3D;
