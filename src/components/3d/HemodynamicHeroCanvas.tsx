import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Activity, ShieldCheck, AlertTriangle, Flame, RotateCw, Eye } from 'lucide-react';
import { cn } from '../../lib/utils';

export type HemodynamicState = 'STABLE' | 'OCCULT' | 'CRITICAL';

export const HemodynamicHeroCanvas: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeState, setActiveState] = useState<HemodynamicState>('OCCULT');
  const [isRotating, setIsRotating] = useState(true);

  // References to communicate with WebGL render loop
  const stateRef = useRef<HemodynamicState>(activeState);
  stateRef.current = activeState;

  const isRotatingRef = useRef<boolean>(isRotating);
  isRotatingRef.current = isRotating;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030712, 0.035);

    const width = container.clientWidth;
    const height = container.clientHeight;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 2.5, 9);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // 2. Geometry 1: 3D Torus Particle Field (The Hemodynamic Ring)
    const particleCount = 2600;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const initialRadii = new Float32Array(particleCount);
    const angles = new Float32Array(particleCount);
    const speeds = new Float32Array(particleCount);

    const colorStable = new THREE.Color(0x14b8a6); // Teal
    const colorOccult = new THREE.Color(0xf59e0b); // Amber
    const colorCritical = new THREE.Color(0xf43f5e); // Rose

    for (let i = 0; i < particleCount; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * Math.PI * 2;
      const R = 3.2 + (Math.random() - 0.5) * 0.8;
      const r = 0.9 + (Math.random() - 0.5) * 0.6;

      const x = (R + r * Math.cos(v)) * Math.cos(u);
      const y = (r * Math.sin(v)) * 1.2;
      const z = (R + r * Math.cos(v)) * Math.sin(u);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      initialRadii[i] = R;
      angles[i] = u;
      speeds[i] = 0.5 + Math.random() * 1.5;

      // Start with Occult color blend
      colors[i * 3] = colorOccult.r;
      colors[i * 3 + 1] = colorOccult.g;
      colors[i * 3 + 2] = colorOccult.b;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Particle Material with Soft Circular Point Texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.3, 'rgba(45, 212, 191, 0.8)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);

    const particleTexture = new THREE.CanvasTexture(canvas);

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.12,
      map: particleTexture,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particleSystem);

    // 3. Geometry 2: Central Pulsing Cardiac Core Sphere
    const coreGeometry = new THREE.IcosahedronGeometry(0.8, 3);
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: 0x0d9488,
      wireframe: true,
      transparent: true,
      opacity: 0.25
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    scene.add(coreMesh);

    // 4. Geometry 3: Orbital Shock Index Meridian Rings
    const ringGroup = new THREE.Group();
    const ringMaterial = new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.2
    });

    for (let r = 0; r < 3; r++) {
      const ringGeom = new THREE.RingGeometry(2.4 + r * 0.7, 2.42 + r * 0.7, 64);
      const ringLine = new THREE.LineLoop(ringGeom, ringMaterial);
      ringLine.rotation.x = Math.PI / 2 + (r - 1) * 0.25;
      ringLine.rotation.y = r * 0.3;
      ringGroup.add(ringLine);
    }
    scene.add(ringGroup);

    // 5. Interactive Mouse Orbit Controls (Soft Inertia)
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let isDragging = false;
    let prevPointerX = 0;
    let prevPointerY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const normY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      if (isDragging) {
        const deltaX = e.clientX - prevPointerX;
        const deltaY = e.clientY - prevPointerY;
        targetX += deltaX * 0.008;
        targetY += deltaY * 0.008;
        prevPointerX = e.clientX;
        prevPointerY = e.clientY;
      } else {
        targetX = normX * 0.8;
        targetY = normY * 0.5;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    // 6. Animation Render Loop
    let clock = new THREE.Clock();
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();
      const currentState = stateRef.current;
      const autoRotate = isRotatingRef.current;

      // Soft damping towards mouse
      mouseX += (targetX - mouseX) * 0.05;
      mouseY += (targetY - mouseY) * 0.05;

      camera.position.x = Math.sin(mouseX) * 9;
      camera.position.z = Math.cos(mouseX) * 9;
      camera.position.y = 2.5 + mouseY * 2;
      camera.lookAt(0, 0, 0);

      // Rotation & Speed based on physiological state
      let speedMultiplier = 1.0;
      let targetColor = colorOccult;

      if (currentState === 'STABLE') {
        speedMultiplier = 0.6;
        targetColor = colorStable;
      } else if (currentState === 'OCCULT') {
        speedMultiplier = 1.4;
        targetColor = colorOccult;
      } else if (currentState === 'CRITICAL') {
        speedMultiplier = 2.8;
        targetColor = colorCritical;
      }

      if (autoRotate) {
        particleSystem.rotation.y += 0.004 * speedMultiplier;
        ringGroup.rotation.y -= 0.002 * speedMultiplier;
      }

      // Cardiac Pulse Waveform Modulation
      const cardiacBPM = currentState === 'STABLE' ? 72 : currentState === 'OCCULT' ? 102 : 124;
      const cardiacFreq = (cardiacBPM / 60) * Math.PI * 2;
      const pulseScale = 1.0 + Math.sin(elapsedTime * cardiacFreq) * (currentState === 'CRITICAL' ? 0.22 : 0.1);

      coreMesh.scale.set(pulseScale, pulseScale, pulseScale);
      coreMaterial.color.lerp(targetColor, 0.05);

      // Particle Color & Position Update
      const colorAttr = particleGeometry.attributes.color;
      const posAttr = particleGeometry.attributes.position;
      const posArray = posAttr.array as Float32Array;
      const colArray = colorAttr.array as Float32Array;

      for (let i = 0; i < particleCount; i++) {
        // Smoothly lerp particle color
        colArray[i * 3] += (targetColor.r - colArray[i * 3]) * 0.04;
        colArray[i * 3 + 1] += (targetColor.g - colArray[i * 3 + 1]) * 0.04;
        colArray[i * 3 + 2] += (targetColor.b - colArray[i * 3 + 2]) * 0.04;

        // Radial turbulence in critical shock state
        if (currentState === 'CRITICAL') {
          const idx = i * 3;
          posArray[idx + 1] += Math.sin(elapsedTime * 6 + i) * 0.01;
        }
      }
      colorAttr.needsUpdate = true;
      if (currentState === 'CRITICAL') posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // 7. Responsive Resize
    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[460px] sm:h-[540px] rounded-3xl overflow-hidden glass-panel border border-slate-800 shadow-2xl bg-gradient-to-b from-slate-950/80 via-slate-900/60 to-slate-950/90">
      
      {/* 3D WebGL Canvas Mounting Point */}
      <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing z-0" />

      {/* Cyber Grid Background Ambient Accent */}
      <div className="absolute inset-0 bg-grid-cyber opacity-30 pointer-events-none" />

      {/* Top Floating Telemetry HUD */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-xs font-mono pointer-events-none z-10">
        <div className="flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-slate-300">
          <Activity className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
          <span className="font-bold text-teal-300">3D PHYSIOLOGICAL VECTOR MODEL</span>
          <span className="text-slate-600">·</span>
          <span className="text-[11px] text-slate-400">2,600 Hemodynamic Nodes</span>
        </div>

        <div className="hidden sm:flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-slate-400 text-[11px]">
          <Eye className="w-3 h-3 text-slate-400" />
          <span>Click & Drag to Orbit · Interactive WebGL</span>
        </div>
      </div>

      {/* Bottom Interactive State Switcher Controls */}
      <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row items-center justify-between gap-3 z-10">
        
        {/* State Toggle Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-950/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-800 shadow-xl">
          <button
            onClick={() => setActiveState('STABLE')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all',
              activeState === 'STABLE'
                ? 'bg-teal-500/20 text-teal-300 border border-teal-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
            <span>PHYSIOLOGIC STABLE</span>
          </button>

          <button
            onClick={() => setActiveState('OCCULT')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all',
              activeState === 'OCCULT'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>OCCULT DIVERGENCE</span>
          </button>

          <button
            onClick={() => setActiveState('CRITICAL')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all',
              activeState === 'CRITICAL'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            <span>OVERT SHOCK</span>
          </button>
        </div>

        {/* Rotation Toggle */}
        <button
          onClick={() => setIsRotating(!isRotating)}
          className="flex items-center gap-1.5 bg-slate-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono text-slate-400 hover:text-slate-200 transition-colors"
        >
          <RotateCw className={cn('w-3 h-3', isRotating && 'animate-spin')} />
          <span>{isRotating ? 'Auto-Orbit: ON' : 'Auto-Orbit: PAUSED'}</span>
        </button>

      </div>

      {/* Floating State Diagnostic HUD Callout */}
      <div className="absolute top-16 left-4 max-w-xs p-3.5 rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-800/90 text-xs space-y-1 z-10 pointer-events-none hidden md:block">
        <div className="text-[10px] font-mono text-slate-500 uppercase">HEMODYNAMIC MESH STATUS</div>
        <div className="font-bold text-slate-100 flex items-center gap-1.5">
          <span className={cn(
            'w-2 h-2 rounded-full',
            activeState === 'STABLE' ? 'bg-teal-400' : activeState === 'OCCULT' ? 'bg-amber-400' : 'bg-rose-400'
          )} />
          <span>
            {activeState === 'STABLE' && 'Equilibrium Flow (SI: 0.62 · HR 72)'}
            {activeState === 'OCCULT' && 'Vasoconstrictive Drift (SI: 1.02 · HR 102)'}
            {activeState === 'CRITICAL' && 'Refractory Decompensation (SI: 1.28 · HR 120)'}
          </span>
        </div>
        <div className="text-[11px] text-slate-400 leading-snug pt-1">
          {activeState === 'STABLE' && 'Peripheral vascular resistance preserved. No occult blood loss acceleration.'}
          {activeState === 'OCCULT' && 'Compensatory tachycardia masking progressive hypovolemia prior to BP collapse.'}
          {activeState === 'CRITICAL' && 'Severe stroke volume depletion. Massive escalation debt compounding risk.'}
        </div>
      </div>

    </div>
  );
};
