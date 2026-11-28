import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowsClockwise, Cube } from '@phosphor-icons/react';
import { usePerformance } from '../context/PerformanceContext';
import { getTierDprCap } from '../utils/deviceTier';

interface MemberName3DProps {
  name: string;
  role: string;
  accentHue: 'emerald' | 'steel';
  isLeader?: boolean;
}

function createExtrudedTextTexture(
  text: string,
  fillStyle: string,
  strokeStyle?: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 280;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const upper = text.toUpperCase();
  let fontSize = 112;
  ctx.font = `700 ${fontSize}px "Space Grotesk", sans-serif`;
  while (ctx.measureText(upper).width > 1160 && fontSize > 56) {
    fontSize -= 4;
    ctx.font = `700 ${fontSize}px "Space Grotesk", sans-serif`;
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (strokeStyle) {
    ctx.lineWidth = 8;
    ctx.strokeStyle = strokeStyle;
    ctx.strokeText(upper, canvas.width / 2, canvas.height / 2);
  }

  ctx.fillStyle = fillStyle;
  ctx.fillText(upper, canvas.width / 2, canvas.height / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function MemberName3D({ name, role, accentHue, isLeader }: MemberName3DProps) {
  const { resolvedTier, capabilities, theme } = usePerformance();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [inBand, setInBand] = useState(false);
  const [rotOffset, setRotOffset] = useState({ x: 4, y: -6 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const targetRotRef = useRef({ x: 0.06, y: -0.14 });

  // Mount WebGL only when near viewport so mobile & desktop stay within WebGL context limits with zero lag
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        setInBand(entries[0]?.isIntersecting ?? false);
      },
      { rootMargin: '120px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const useWebGL = inBand && resolvedTier !== 'lite' && capabilities.webglSupported;

  useEffect(() => {
    if (!useWebGL || !canvasHostRef.current || !containerRef.current) return;

    const host = canvasHostRef.current;
    const container = containerRef.current;
    let width = Math.max(host.clientWidth, 260);
    let height = Math.max(host.clientHeight, 180);

    const getPlateCamZ = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(36 / 2));
      return Math.max(6.2, 3.05 / (tanHalfFov * Math.max(aspect, 0.65)));
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 0, getPlateCamZ(width, height));

    const renderer = new THREE.WebGLRenderer({
      antialias: resolvedTier === 'ultra',
      alpha: true,
      powerPreference: 'default',
    });
    renderer.setPixelRatio(getTierDprCap(resolvedTier));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Volumetric Z-slice 3D name extrusion matching the DRAG 3D logo aesthetic
    const isDark = theme === 'dark';
    const frontColor = isDark ? '#EEF6F0' : '#08120C';
    const midColor = accentHue === 'emerald' ? '#24DC6D' : '#94A89B';
    const depthColor = '#0F4D28';

    const frontTex = createExtrudedTextTexture(name, frontColor, '#137A3D');
    const midTex = createExtrudedTextTexture(name, midColor);
    const depthTex = createExtrudedTextTexture(name, depthColor);

    const planeGeo = new THREE.PlaneGeometry(5.6, 1.22);
    const sliceMaterials: THREE.MeshBasicMaterial[] = [];

    const sliceCount = resolvedTier === 'ultra' ? 10 : 6;
    for (let i = sliceCount; i >= 1; i--) {
      const ratio = i / sliceCount;
      const mat = new THREE.MeshBasicMaterial({
        map: i <= 2 ? midTex : depthTex,
        transparent: true,
        opacity: 0.72 - ratio * 0.28,
        depthWrite: false,
      });
      sliceMaterials.push(mat);
      const slice = new THREE.Mesh(planeGeo, mat);
      slice.position.z = -i * 0.032;
      rootGroup.add(slice);
    }

    const frontMat = new THREE.MeshBasicMaterial({
      map: frontTex,
      transparent: true,
    });
    const frontMesh = new THREE.Mesh(planeGeo, frontMat);
    frontMesh.position.z = 0.02;
    rootGroup.add(frontMesh);

    // Doomsday emerald portal ring behind the 3D name
    const ringGeo = new THREE.TorusGeometry(
      isLeader ? 1.85 : 1.55,
      0.024,
      8,
      resolvedTier === 'ultra' ? 48 : 28
    );
    const ringMat = new THREE.MeshBasicMaterial({
      color: accentHue === 'emerald' ? 0x24dc6d : 0x16a34a,
      transparent: true,
      opacity: 0.55,
    });
    const portalRing = new THREE.Mesh(ringGeo, ringMat);
    portalRing.position.z = -0.65;
    rootGroup.add(portalRing);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        width = Math.max(entry.contentRect.width, 240);
        height = Math.max(entry.contentRect.height, 160);
        camera.aspect = width / height;
        camera.position.z = getPlateCamZ(width, height);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(getTierDprCap(resolvedTier));
        renderer.setSize(width, height);
      }
    });
    resizeObserver.observe(host);

    let isVisible = true;
    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    visObs.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!isVisible || document.hidden) return;

      elapsed += dt;
      if (!dragRef.current.active) {
        targetRotRef.current.y = Math.sin(elapsed * 0.7) * 0.22;
        targetRotRef.current.x = Math.cos(elapsed * 0.55) * 0.08;
      }

      rootGroup.rotation.x += (targetRotRef.current.x - rootGroup.rotation.x) * 0.09;
      rootGroup.rotation.y += (targetRotRef.current.y - rootGroup.rotation.y) * 0.09;
      portalRing.rotation.z = elapsed * 0.35;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visObs.disconnect();
      planeGeo.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      frontMat.dispose();
      sliceMaterials.forEach((m) => m.dispose());
      frontTex.dispose();
      midTex.dispose();
      depthTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [useWebGL, resolvedTier, name, accentHue, isLeader, theme]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;

    if (useWebGL) {
      targetRotRef.current.y = Math.max(-0.85, Math.min(0.85, targetRotRef.current.y + dx * 0.008));
      targetRotRef.current.x = Math.max(-0.5, Math.min(0.5, targetRotRef.current.x + dy * 0.008));
    } else {
      setRotOffset((prev) => ({
        x: Math.max(-18, Math.min(18, prev.x - dy * 0.25)),
        y: Math.max(-24, Math.min(24, prev.y + dx * 0.25)),
      }));
    }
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
      className="relative w-full h-[190px] sm:h-[220px] rounded-xl border border-[var(--border-accent)] bg-[var(--bg-canvas)] overflow-hidden select-none cursor-grab active:cursor-grabbing"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 doomsday-portal-bg" />

      {useWebGL ? (
        <div ref={canvasHostRef} className="w-full h-full relative z-10" />
      ) : (
        /* CSS 3D layered fallback for Lite mode / off-screen */
        <div className="w-full h-full relative z-10 flex items-center justify-center px-4 perspective-stage">
          <div
            className="preserve-3d text-center transition-transform duration-200 ease-out"
            style={{
              transform: `rotateX(${rotOffset.x}deg) rotateY(${rotOffset.y}deg)`,
            }}
          >
            <p
              className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-wider text-[var(--text-primary)]"
              style={{
                textShadow:
                  '0 2px 0 #137A3D, 0 4px 0 #0F5E32, 0 6px 0 #0A3E20, 0 12px 24px rgba(36, 220, 109, 0.38)',
                transform: 'translateZ(20px)',
              }}
            >
              {name}
            </p>
            <p className="mt-2 font-mono text-xs sm:text-sm uppercase tracking-[0.22em] text-[var(--accent-primary)]">
              {role}
            </p>
          </div>
        </div>
      )}

      <div className="absolute bottom-2.5 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-2.5 py-1 text-[11px] font-mono text-[var(--text-secondary)]">
          <Cube size={13} weight="duotone" className="text-[var(--accent-primary)]" />
          <span>Interactive Nameplate</span>
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            targetRotRef.current = { x: 0.06, y: -0.14 };
            setRotOffset({ x: 4, y: -6 });
          }}
          className="pointer-events-auto inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--border-accent)] cursor-pointer"
          aria-label={`Reset orientation for ${name}`}
        >
          <ArrowsClockwise size={12} weight="bold" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}

