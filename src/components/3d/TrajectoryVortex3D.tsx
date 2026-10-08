import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { usePatientStore } from '../../stores/patientStore';
import {
  RotateCcw,
  RotateCw,
  Compass,
  Maximize2,
  Info,
  Activity,
  Layers,
  Sparkles,
  TrendingDown,
  Clock
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface TrajectoryVortex3DProps {
  patientId?: string;
  className?: string;
  height?: number | string;
}

export const TrajectoryVortex3D: React.FC<TrajectoryVortex3DProps> = ({
  patientId = 'NG-024',
  className = '',
  height = 420
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const { patients, getPatientById } = usePatientStore();
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(null);
  const [cameraPreset, setCameraPreset] = useState<'ISOMETRIC' | 'AXIAL' | 'SAGITTAL'>('ISOMETRIC');
  const [isAutoRotate, setIsAutoRotate] = useState(true);

  const patient = getPatientById(patientId) || patients[0];
  const observations = patient?.observations || [];

  // WebGL references
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const isAutoRotateRef = useRef(isAutoRotate);
  isAutoRotateRef.current = isAutoRotate;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Scene setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030712, 0.04);

    const width = container.clientWidth;
    const canvasHeight = typeof height === 'number' ? height : container.clientHeight || 420;

    const camera = new THREE.PerspectiveCamera(45, width / canvasHeight, 0.1, 100);
    camera.position.set(7, 5, 8);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, canvasHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // 2. Clinical Coordinate Grid & Axis
    const gridGroup = new THREE.Group();
    const gridHelper = new THREE.GridHelper(10, 10, 0x14b8a6, 0x1e293b);
    gridHelper.position.y = -2;
    gridGroup.add(gridHelper);

    // Axis indicators
    const axisMaterialX = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6 });
    const axisGeomX = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-5, -2, -5),
      new THREE.Vector3(5, -2, -5)
    ]);
    gridGroup.add(new THREE.Line(axisGeomX, axisMaterialX));

    const axisMaterialY = new THREE.LineBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.6 });
    const axisGeomY = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-5, -2, -5),
      new THREE.Vector3(-5, 4, -5)
    ]);
    gridGroup.add(new THREE.Line(axisGeomY, axisMaterialY));

    const axisMaterialZ = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.6 });
    const axisGeomZ = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-5, -2, -5),
      new THREE.Vector3(-5, -2, 5)
    ]);
    gridGroup.add(new THREE.Line(axisGeomZ, axisMaterialZ));

    scene.add(gridGroup);

    // 3. Dynamic Patient Trajectory Curve Group
    const trajectoryGroup = new THREE.Group();
    scene.add(trajectoryGroup);

    // Create 3D points based on observations
    // X = Time normalized (-4 to +4)
    // Y = Strain / Hemodynamic Risk (-1.5 to +3.5)
    // Z = Escalation Debt / Response Lag (-3 to +3)
    const count = observations.length;
    const curvePoints: THREE.Vector3[] = [];
    const hrPoints: THREE.Vector3[] = [];
    const bpPoints: THREE.Vector3[] = [];

    observations.forEach((obs, idx) => {
      const tNorm = count > 1 ? (idx / (count - 1)) * 8 - 4 : 0;
      
      // Calculate normalized strain metrics
      const lossNorm = Math.min((obs.bloodLoss.cumulativeLossMl / 1000) * 4 - 1.5, 4);
      const hrNorm = Math.min(((obs.vitals.heartRate - 70) / 60) * 3 - 1, 3.5);
      const sbpInverted = Math.max((120 - obs.vitals.systolicBP) / 40 * 2, -1);
      
      // Trajectory vector
      const yStrain = (lossNorm * 0.5 + hrNorm * 0.3 + sbpInverted * 0.2);
      const zDebt = (patient.escalationDebt?.totalMinutesOverdue || 0) * 0.1 - 1 + idx * 0.4;

      curvePoints.push(new THREE.Vector3(tNorm, yStrain, zDebt));
      hrPoints.push(new THREE.Vector3(tNorm, hrNorm, zDebt - 0.5));
      bpPoints.push(new THREE.Vector3(tNorm, -sbpInverted, zDebt + 0.5));
    });

    // Main Converged Trajectory Ribbon Curve
    if (curvePoints.length >= 2) {
      const curve = new THREE.CatmullRomCurve3(curvePoints);
      const tubeGeometry = new THREE.TubeGeometry(curve, 64, 0.08, 8, false);

      // Color tube based on patient risk
      let tubeColor = 0x14b8a6; // stable teal
      if (patient.riskAssessment.tier === 'CRITICAL_RED') tubeColor = 0xf43f5e; // rose
      else if (patient.riskAssessment.tier === 'ESCALATE_AMBER') tubeColor = 0xf59e0b; // amber
      else if (patient.dataConfidence.verificationStatus === 'UNCERTAIN') tubeColor = 0xa855f7; // purple

      const tubeMaterial = new THREE.MeshStandardMaterial({
        color: tubeColor,
        roughness: 0.2,
        metalness: 0.8,
        emissive: tubeColor,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: patient.dataConfidence.verificationStatus === 'UNCERTAIN' ? 0.6 : 0.95
      });

      const tubeMesh = new THREE.Mesh(tubeGeometry, tubeMaterial);
      trajectoryGroup.add(tubeMesh);

      // Secondary HR Ribbon
      const hrCurve = new THREE.CatmullRomCurve3(hrPoints);
      const hrTube = new THREE.TubeGeometry(hrCurve, 48, 0.03, 6, false);
      const hrMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.6 });
      trajectoryGroup.add(new THREE.Mesh(hrTube, hrMat));

      // Secondary BP Ribbon
      const bpCurve = new THREE.CatmullRomCurve3(bpPoints);
      const bpTube = new THREE.TubeGeometry(bpCurve, 48, 0.03, 6, false);
      const bpMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6 });
      trajectoryGroup.add(new THREE.Mesh(bpTube, bpMat));
    }

    // 4. Interactive Node Spheres at Observation Checkpoints
    const nodeSpheres: THREE.Mesh[] = [];
    curvePoints.forEach((pt, i) => {
      const sphereGeo = new THREE.SphereGeometry(0.16, 16, 16);
      const sphereMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: patient.riskAssessment.tier === 'CRITICAL_RED' ? 0xf43f5e : 0x14b8a6,
        emissiveIntensity: 0.8,
        roughness: 0.1,
        metalness: 0.9
      });
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);
      sphere.position.copy(pt);
      sphere.userData = { index: i, obs: observations[i] };
      trajectoryGroup.add(sphere);
      nodeSpheres.push(sphere);

      // Node Vertical Dropline to Floor
      const dropGeom = new THREE.BufferGeometry().setFromPoints([
        pt,
        new THREE.Vector3(pt.x, -2, pt.z)
      ]);
      const dropMat = new THREE.LineDashedMaterial({
        color: 0x475569,
        dashSize: 0.15,
        gapSize: 0.1,
        transparent: true,
        opacity: 0.4
      });
      const dropLine = new THREE.Line(dropGeom, dropMat);
      dropLine.computeLineDistances();
      trajectoryGroup.add(dropLine);
    });

    // 5. Surrounding Physiological Ambient Particles
    const particleCount = 400;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    const pCols = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 12;
      pPos[i * 3 + 1] = Math.random() * 6 - 2;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 12;

      pCols[i * 3] = 0.08;
      pCols[i * 3 + 1] = 0.72;
      pCols[i * 3 + 2] = 0.65;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCols, 3));

    const pMat = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending
    });
    const ambientParticles = new THREE.Points(pGeo, pMat);
    scene.add(ambientParticles);

    // 6. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x14b8a6, 2, 20);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xf43f5e, 2, 20);
    pointLight2.position.set(-5, 3, -5);
    scene.add(pointLight2);

    // 7. Mouse Orbit Interaction
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let rotationSpeedX = 0;
    let rotationSpeedY = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      rotationSpeedY = deltaX * 0.005;
      rotationSpeedX = deltaY * 0.005;

      trajectoryGroup.rotation.y += rotationSpeedY;
      gridGroup.rotation.y += rotationSpeedY;
      trajectoryGroup.rotation.x = Math.max(-0.5, Math.min(0.8, trajectoryGroup.rotation.x + rotationSpeedX));
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const domElement = renderer.domElement;
    domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Raycaster for clicking node checkpoints
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onClick = (e: MouseEvent) => {
      const rect = domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(nodeSpheres);
      if (intersects.length > 0) {
        const hit = intersects[0].object;
        setSelectedPointIndex(hit.userData.index);
      }
    };
    domElement.addEventListener('click', onClick);

    // 8. Animation Render Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Slow ambient auto-orbit when idle
      if (!isDragging && isAutoRotateRef.current) {
        trajectoryGroup.rotation.y += 0.003;
        gridGroup.rotation.y += 0.003;
      }

      // Gentle floating nodes pulsation
      nodeSpheres.forEach((node, i) => {
        const scale = 1 + Math.sin(elapsedTime * 3 + i) * 0.12;
        node.scale.set(scale, scale, scale);
      });

      // Ambient particle slow oscillation
      ambientParticles.rotation.y = elapsedTime * 0.02;

      renderer.render(scene, camera);
    };

    animate();

    // 9. Resize Handler
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newH = typeof height === 'number' ? height : container.clientHeight || 420;
      camera.aspect = newWidth / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newH);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      domElement.removeEventListener('click', onClick);
      window.removeEventListener('resize', handleResize);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [patientId, height, patient, observations]);

  // Handle Camera Presets
  const applyCameraPreset = (preset: 'ISOMETRIC' | 'AXIAL' | 'SAGITTAL') => {
    setCameraPreset(preset);
    if (!cameraRef.current) return;
    if (preset === 'ISOMETRIC') {
      cameraRef.current.position.set(7, 5, 8);
      cameraRef.current.lookAt(0, 0, 0);
    } else if (preset === 'AXIAL') {
      cameraRef.current.position.set(0, 11, 0.1);
      cameraRef.current.lookAt(0, 0, 0);
    } else if (preset === 'SAGITTAL') {
      cameraRef.current.position.set(11, 1, 0);
      cameraRef.current.lookAt(0, 0, 0);
    }
  };

  const selectedObs = selectedPointIndex !== null ? observations[selectedPointIndex] : null;

  return (
    <div className={cn('relative w-full rounded-2xl bg-slate-950 border border-slate-800/90 overflow-hidden shadow-2xl', className)}>
      
      {/* 3D WebGL Canvas Container */}
      <div ref={mountRef} className="w-full cursor-grab active:cursor-grabbing" style={{ height }} />

      {/* Top Overlay HUD Banner */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 rounded-lg bg-slate-900/90 backdrop-blur-md border border-slate-700/80 text-xs font-mono flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            <span className="font-bold text-slate-100">{patient.id}</span>
            <span className="text-slate-500">·</span>
            <span className="text-teal-300">3D Hemodynamic Vector Space</span>
          </div>

          <div className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md border border-slate-800 text-[11px] font-mono text-slate-400">
            <Layers className="w-3 h-3 text-teal-400" />
            <span>Dim: (Time, Strain, Debt)</span>
          </div>
        </div>

        {/* Camera Preset Switcher & Auto-orbit */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            onClick={() => setIsAutoRotate(!isAutoRotate)}
            className="p-1.5 rounded-lg bg-slate-900/90 backdrop-blur-md border border-slate-800 text-slate-300 hover:text-white text-xs font-mono flex items-center gap-1 transition-colors"
            title="Toggle Continuous Orbit"
          >
            <RotateCw className={cn('w-3.5 h-3.5', isAutoRotate && 'animate-spin')} />
            <span className="hidden md:inline">{isAutoRotate ? 'Orbit: ON' : 'Orbit: OFF'}</span>
          </button>

          <div className="flex items-center bg-slate-900/90 backdrop-blur-md p-1 rounded-lg border border-slate-800 text-[11px] font-mono">
            <button
              onClick={() => applyCameraPreset('ISOMETRIC')}
              className={cn(
                'px-2 py-0.5 rounded transition-colors',
                cameraPreset === 'ISOMETRIC' ? 'bg-teal-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              Iso
            </button>
            <button
              onClick={() => applyCameraPreset('AXIAL')}
              className={cn(
                'px-2 py-0.5 rounded transition-colors',
                cameraPreset === 'AXIAL' ? 'bg-teal-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              Axial
            </button>
            <button
              onClick={() => applyCameraPreset('SAGITTAL')}
              className={cn(
                'px-2 py-0.5 rounded transition-colors',
                cameraPreset === 'SAGITTAL' ? 'bg-teal-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              Sagittal
            </button>
          </div>
        </div>
      </div>

      {/* Legend & Stream Indicators */}
      <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2 pointer-events-none z-10 text-[10px] font-mono">
        <div className="px-2 py-1 rounded bg-slate-950/85 backdrop-blur-md border border-slate-800 flex items-center gap-1.5">
          <span className="w-2.5 h-1 rounded-full bg-rose-500" />
          <span className="text-slate-300">Composite Trajectory</span>
        </div>
        <div className="px-2 py-1 rounded bg-slate-950/85 backdrop-blur-md border border-slate-800 flex items-center gap-1.5">
          <span className="w-2.5 h-1 rounded-full bg-amber-400" />
          <span className="text-slate-300">Heart Rate Vector</span>
        </div>
        <div className="px-2 py-1 rounded bg-slate-950/85 backdrop-blur-md border border-slate-800 flex items-center gap-1.5">
          <span className="w-2.5 h-1 rounded-full bg-sky-400" />
          <span className="text-slate-300">BP / Afterload</span>
        </div>
      </div>

      {/* Selected Observation Checkpoint Details Modal / Drawer in 3D Space */}
      {selectedObs && (
        <div className="absolute bottom-3 right-3 max-w-xs p-3.5 rounded-xl bg-slate-900/95 backdrop-blur-lg border border-teal-500/50 shadow-2xl z-20 space-y-1.5 animate-in fade-in zoom-in-95 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1">
            <span className="font-mono font-bold text-teal-300">
              Checkpoint T+{selectedObs.minutesPostpartum}m
            </span>
            <button
              onClick={() => setSelectedPointIndex(null)}
              className="text-[10px] text-slate-500 hover:text-slate-300 font-mono"
            >
              CLOSE
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono text-[11px] pt-1">
            <div>
              <span className="text-slate-500">Heart Rate:</span>{' '}
              <span className="font-bold text-amber-300">{selectedObs.vitals.heartRate} bpm</span>
            </div>
            <div>
              <span className="text-slate-500">BP:</span>{' '}
              <span className="font-bold text-sky-300">{selectedObs.vitals.systolicBP}/{selectedObs.vitals.diastolicBP}</span>
            </div>
            <div>
              <span className="text-slate-500">Shock Index:</span>{' '}
              <span className="font-bold text-teal-300">
                {(selectedObs.vitals.heartRate / selectedObs.vitals.systolicBP).toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Blood Loss:</span>{' '}
              <span className="font-bold text-rose-300">{selectedObs.bloodLoss.cumulativeLossMl} mL</span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-800/80">
            Recorded: {new Date(selectedObs.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · Click & drag 3D space to rotate
          </div>
        </div>
      )}

      {/* Helper Orbit Tooltip hint */}
      <div className="absolute top-12 left-3 text-[10px] font-mono text-slate-500 pointer-events-none hidden lg:block">
        Left-click & drag to orbit in 3D coordinate space · Click white nodes to inspect checkpoint
      </div>

    </div>
  );
};
