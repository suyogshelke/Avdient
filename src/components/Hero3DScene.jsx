import { Component, Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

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

function GlassPrismCluster() {
  const clusterRef = useRef(null);
  const innerRef = useRef(null);
  const ringOneRef = useRef(null);
  const ringTwoRef = useRef(null);

  const satellitePositions = useMemo(
    () => [
      [2.1, 0.85, 0.45],
      [-2.05, -0.7, 0.7],
      [1.35, -1.55, -0.6],
      [-1.5, 1.35, -0.55],
    ],
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const pointerX = state.pointer.x * 0.35;
    const pointerY = state.pointer.y * 0.28;

    if (clusterRef.current) {
      clusterRef.current.rotation.y = THREE.MathUtils.lerp(
        clusterRef.current.rotation.y,
        t * 0.16 + pointerX,
        Math.min(1, delta * 3.5)
      );
      clusterRef.current.rotation.x = THREE.MathUtils.lerp(
        clusterRef.current.rotation.x,
        Math.sin(t * 0.35) * 0.12 - pointerY,
        Math.min(1, delta * 3.5)
      );
    }

    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * 0.42;
      innerRef.current.rotation.z += delta * 0.24;
    }

    if (ringOneRef.current) {
      ringOneRef.current.rotation.z += delta * 0.18;
    }

    if (ringTwoRef.current) {
      ringTwoRef.current.rotation.z -= delta * 0.14;
    }
  });

  return (
    <group ref={clusterRef}>
      <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.45}>
        {/* Outer refractive ice-glass prism */}
        <mesh scale={1.45}>
          <icosahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial
            color="#f0f7ff"
            transmission={0.92}
            opacity={1}
            transparent
            roughness={0.07}
            metalness={0.02}
            ior={1.48}
            thickness={1.6}
            clearcoat={1}
            clearcoatRoughness={0.06}
            iridescence={0.45}
            iridescenceIOR={1.32}
            attenuationColor="#2563eb"
            attenuationDistance={2.6}
          />
        </mesh>

        {/* Crisp glass edge wireframe */}
        <mesh scale={1.456}>
          <icosahedronGeometry args={[1, 0]} />
          <meshBasicMaterial
            color="#3b82f6"
            wireframe
            transparent
            opacity={0.18}
          />
        </mesh>

        {/* Inner suspended electric-blue architectural core */}
        <group ref={innerRef}>
          <mesh scale={0.78}>
            <octahedronGeometry args={[1, 1]} />
            <meshStandardMaterial
              color="#2563eb"
              emissive="#1d4ed8"
              emissiveIntensity={0.45}
              metalness={0.35}
              roughness={0.2}
              wireframe
            />
          </mesh>
          <mesh scale={0.46}>
            <octahedronGeometry args={[1, 0]} />
            <meshPhysicalMaterial
              color="#38bdf8"
              emissive="#2563eb"
              emissiveIntensity={0.38}
              roughness={0.15}
              metalness={0.15}
              clearcoat={1}
            />
          </mesh>
        </group>
      </Float>

      {/* Precision orbital rings */}
      <mesh ref={ringOneRef} rotation={[Math.PI / 2.6, 0.35, 0]}>
        <torusGeometry args={[2.12, 0.011, 20, 120]} />
        <meshStandardMaterial
          color="#2563eb"
          metalness={0.5}
          roughness={0.25}
          transparent
          opacity={0.55}
        />
      </mesh>

      <mesh ref={ringTwoRef} rotation={[-Math.PI / 3.1, -0.45, 0.3]}>
        <torusGeometry args={[2.46, 0.008, 16, 120]} />
        <meshStandardMaterial
          color="#64748b"
          metalness={0.4}
          roughness={0.35}
          transparent
          opacity={0.32}
        />
      </mesh>

      {/* Floating glass satellite nodes */}
      {satellitePositions.map((pos, idx) => (
        <Float
          key={idx}
          speed={1.5 + idx * 0.3}
          rotationIntensity={0.6}
          floatIntensity={0.6}
        >
          <mesh position={pos} scale={idx % 2 === 0 ? 0.16 : 0.12}>
            <octahedronGeometry args={[1, 0]} />
            <meshPhysicalMaterial
              color={idx % 2 === 0 ? '#38bdf8' : '#2563eb'}
              transmission={0.6}
              roughness={0.1}
              metalness={0.15}
              clearcoat={1}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function ProceduralStudioLights() {
  return (
    <Environment resolution={256} frames={1}>
      <group rotation={[-Math.PI / 4, 0, 0]}>
        <Lightformer
          form="rect"
          intensity={3.5}
          color="#ffffff"
          position={[0, 4, -3]}
          scale={[10, 4, 1]}
        />
        <Lightformer
          form="ring"
          intensity={2.4}
          color="#38bdf8"
          position={[-4, 2, 3]}
          scale={[5, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#2563eb"
          position={[4, -2, 2]}
          scale={[6, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#eff6ff"
          position={[0, -4, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[12, 12, 1]}
        />
      </group>
    </Environment>
  );
}

function StaticGlassFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="glass-surface animate-float-slow relative flex h-64 w-64 items-center justify-center rounded-[2.5rem] rotate-12 border border-blue-200/70">
        <div className="h-36 w-36 rounded-3xl bg-gradient-to-br from-blue-500/20 via-sky-300/25 to-white/90 border border-white shadow-inner -rotate-12 flex items-center justify-center">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-600 to-sky-400 shadow-lg shadow-blue-500/30 rotate-45" />
        </div>
      </div>
    </div>
  );
}

export default function Hero3DScene() {
  return (
    <div className="relative h-[380px] sm:h-[440px] lg:h-[520px] w-full">
      {/* Soft luminous ice-blue radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.20),rgba(37,99,235,0.08)_46%,transparent_72%)] blur-2xl"
      />

      {/* Hairline concentric blueprint ring behind 3D prism */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="h-72 w-72 sm:h-96 sm:w-96 rounded-full border border-slate-200/70" />
        <div className="absolute h-52 w-52 sm:h-68 sm:w-68 rounded-full border border-dashed border-blue-300/50" />
      </div>

      {/* Real-time WebGL 3D Canvas */}
      <WebGLErrorBoundary fallback={<StaticGlassFallback />}>
        <Suspense fallback={<StaticGlassFallback />}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0, 6.2], fov: 38 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            className="h-full w-full cursor-grab active:cursor-grabbing"
          >
            <ambientLight intensity={0.9} />
            <directionalLight position={[5, 6, 5]} intensity={1.8} color="#ffffff" />
            <pointLight position={[-4, -3, 4]} intensity={1.2} color="#38bdf8" />
            <pointLight position={[3, 2, -3]} intensity={1.0} color="#2563eb" />
            <ProceduralStudioLights />
            <GlassPrismCluster />
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>

      {/* Floating Glass Telemetry Pills */}
      <div className="glass-pill animate-float-slow pointer-events-none absolute left-2 top-8 sm:left-4 sm:top-10 rounded-2xl px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blue-600 shadow-[0_0_8px_#2563eb]" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-700">
            WebGL Glass Core
          </span>
        </div>
        <p className="mt-0.5 text-xs font-medium text-slate-500">
          Interactive 3D · 60fps
        </p>
      </div>

      <div
        className="glass-pill animate-float-slow pointer-events-none absolute bottom-6 right-2 sm:bottom-10 sm:right-4 rounded-2xl px-3.5 py-2.5"
        style={{ animationDelay: '1.8s' }}
      >
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-sky-500" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-700">
            Edge Cloud · D1
          </span>
        </div>
        <p className="mt-0.5 text-xs font-medium text-slate-500">
          AI · SaaS · Automation
        </p>
      </div>
    </div>
  );
}

