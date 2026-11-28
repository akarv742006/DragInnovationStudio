import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ArrowsClockwise, Compass } from '@phosphor-icons/react';
import { usePerformance } from '../context/PerformanceContext';
import { GameMechanic } from '../data/studioData';
import { getTierDprCap } from '../utils/deviceTier';

interface PoliticalBoard3DProps {
  mechanics: GameMechanic[];
  activeId: string;
  onSelectMechanic: (id: string) => void;
}

export function PoliticalBoard3D({
  mechanics,
  activeId,
  onSelectMechanic,
}: PoliticalBoard3DProps) {
  const { resolvedTier, capabilities, reportFpsSample, theme } = usePerformance();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const activeIdRef = useRef(activeId);
  const onSelectRef = useRef(onSelectMechanic);
  const yawRef = useRef(0.35);
  const pitchRef = useRef(0.58);
  const dragRef = useRef({ active: false, moved: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    onSelectRef.current = onSelectMechanic;
  }, [onSelectMechanic]);

  const useWebGL = resolvedTier !== 'lite' && capabilities.webglSupported;

  useEffect(() => {
    if (!useWebGL || !canvasHostRef.current || !containerRef.current) return;

    const host = canvasHostRef.current;
    const container = containerRef.current;
    let width = Math.max(host.clientWidth, 280);
    let height = Math.max(host.clientHeight, 280);

    const applyResponsiveCamera = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      const scale = aspect < 1.15 ? 1.15 / Math.max(aspect, 0.65) : 1;
      camera.aspect = aspect;
      camera.position.set(0, 3.6 * scale, 5.4 * scale);
      camera.lookAt(0, 0.4, 0);
      camera.updateProjectionMatrix();
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    applyResponsiveCamera(width, height);

    const renderer = new THREE.WebGLRenderer({
      antialias: resolvedTier === 'ultra',
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(getTierDprCap(resolvedTier));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);

    const cyanLight = new THREE.PointLight(0x24dc6d, 16, 18);
    cyanLight.position.set(3, 4, 3);
    scene.add(cyanLight);

    const violetLight = new THREE.PointLight(0xd9e6de, 10, 16);
    violetLight.position.set(-3, 3.5, -2);
    scene.add(violetLight);

    const boardGroup = new THREE.Group();
    scene.add(boardGroup);

    // Forged obsidian-gunmetal war-room command table base
    const baseGeo = new THREE.CylinderGeometry(2.35, 2.55, 0.22, resolvedTier === 'ultra' ? 48 : 28);
    const baseMat = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x0d1310 : 0x1e2922,
      metalness: 0.84,
      roughness: 0.26,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.11;
    boardGroup.add(baseMesh);

    const ringGeo = new THREE.RingGeometry(2.1, 2.18, resolvedTier === 'ultra' ? 64 : 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x24dc6d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.82,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.015;
    boardGroup.add(ringMesh);

    const innerRingGeo = new THREE.RingGeometry(1.15, 1.2, resolvedTier === 'ultra' ? 48 : 28);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0xcbd6cf,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
    });
    const innerRingMesh = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRingMesh.rotation.x = -Math.PI / 2;
    innerRingMesh.position.y = 0.015;
    boardGroup.add(innerRingMesh);

    // Grid helper on board
    const grid = new THREE.GridHelper(3.4, 10, 0x24dc6d, 0x1c2b22);
    grid.position.y = 0.01;
    if (Array.isArray(grid.material)) {
      grid.material.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.28;
      });
    } else {
      grid.material.transparent = true;
      grid.material.opacity = 0.28;
    }
    boardGroup.add(grid);

    // Interactive mechanic pillars (hexagonal towers)
    const pillarEntries: Array<{
      id: string;
      mesh: THREE.Mesh;
      cap: THREE.Mesh;
      baseHeight: number;
      mat: THREE.MeshStandardMaterial;
    }> = [];

    const pillarGeo = new THREE.CylinderGeometry(0.32, 0.38, 1, 6);
    const capGeo = new THREE.OctahedronGeometry(0.18, 0);

    mechanics.forEach((m) => {
      const colorHex = new THREE.Color(m.nodeColor);
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.25,
        metalness: 0.4,
        roughness: 0.28,
      });
      const mesh = new THREE.Mesh(pillarGeo, mat);
      mesh.position.set(m.coordinates[0], m.nodeHeight * 0.5, m.coordinates[1]);
      mesh.scale.y = m.nodeHeight;
      mesh.userData = { mechanicId: m.id };
      boardGroup.add(mesh);

      const capMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.75,
      });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.set(m.coordinates[0], m.nodeHeight + 0.35, m.coordinates[1]);
      boardGroup.add(cap);

      pillarEntries.push({
        id: m.id,
        mesh,
        cap,
        baseHeight: m.nodeHeight,
        mat,
      });
    });

    // Raycaster for direct 3D pillar selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handleCanvasClick = (ev: MouseEvent) => {
      if (dragRef.current.moved) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pillarEntries.map((p) => p.mesh), false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.mechanicId as string | undefined;
        if (hitId) onSelectRef.current(hitId);
      }
    };
    renderer.domElement.addEventListener('click', handleCanvasClick);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        width = Math.max(entry.contentRect.width, 240);
        height = Math.max(entry.contentRect.height, 240);
        applyResponsiveCamera(width, height);
        renderer.setPixelRatio(getTierDprCap(resolvedTier));
        renderer.setSize(width, height);
      }
    });
    resizeObserver.observe(host);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let frames = 0;
    let fpsWindow = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!isVisible || document.hidden) return;

      elapsed += dt;
      frames += 1;
      fpsWindow += dt;
      if (fpsWindow >= 0.9) {
        reportFpsSample(frames / fpsWindow);
        frames = 0;
        fpsWindow = 0;
      }

      if (!dragRef.current.active) {
        yawRef.current += dt * 0.14;
      }

      boardGroup.rotation.y += (yawRef.current - boardGroup.rotation.y) * 0.08;
      boardGroup.rotation.x += ((pitchRef.current - 0.58) * 0.45 - boardGroup.rotation.x) * 0.08;

      const currentActive = activeIdRef.current;
      pillarEntries.forEach((p, idx) => {
        const isSelected = p.id === currentActive;
        const targetHeight = isSelected ? p.baseHeight * 1.24 : p.baseHeight * 0.92;
        p.mesh.scale.y += (targetHeight - p.mesh.scale.y) * 0.12;
        p.mesh.position.y = p.mesh.scale.y * 0.5;
        p.mat.emissiveIntensity += ((isSelected ? 0.85 : 0.2) - p.mat.emissiveIntensity) * 0.12;

        p.cap.position.y = p.mesh.scale.y + 0.34 + Math.sin(elapsed * 2 + idx) * 0.07;
        p.cap.rotation.y = elapsed * (isSelected ? 1.8 : 0.7);
      });

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      baseGeo.dispose();
      baseMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      pillarGeo.dispose();
      capGeo.dispose();
      pillarEntries.forEach((p) => {
        p.mat.dispose();
        (p.cap.material as THREE.Material).dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [useWebGL, resolvedTier, mechanics, theme, reportFpsSample]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, moved: false, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      dragRef.current.moved = true;
    }
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    yawRef.current += dx * 0.009;
    pitchRef.current = Math.max(0.25, Math.min(0.95, pitchRef.current + dy * 0.004));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ touchAction: 'pan-y' }}
      className="relative w-full h-[340px] sm:h-[390px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 overflow-hidden select-none cursor-grab active:cursor-grabbing"
    >
      {useWebGL ? (
        <div ref={canvasHostRef} className="w-full h-full" />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-5 perspective-stage">
          <div
            className="preserve-3d relative w-full h-full max-w-[520px] rounded-xl overflow-hidden border border-[var(--border-accent)]"
            style={{ transform: 'rotateX(10deg) rotateY(-8deg)' }}
          >
            <img
              src="./images/king-makers-keyart.jpg"
              alt="King Makers of Indian Politics tactical war room concept"
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      )}

      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-md px-3 py-1.5 text-xs text-[var(--text-secondary)]">
          <Compass size={15} weight="duotone" className="text-[var(--accent-primary)]" />
          <span>
            {useWebGL
              ? 'Click a tactical pillar or drag to inspect'
              : 'Key art projection (Lite mode)'}
          </span>
        </div>

        {useWebGL && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              yawRef.current = 0.35;
              pitchRef.current = 0.58;
            }}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-md px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-accent)] transition-colors cursor-pointer"
          >
            <ArrowsClockwise size={14} weight="bold" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}

