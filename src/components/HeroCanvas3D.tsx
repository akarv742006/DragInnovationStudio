import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowsClockwise, Cube, HandGrabbing } from '@phosphor-icons/react';
import { usePerformance } from '../context/PerformanceContext';
import { getTierDprCap } from '../utils/deviceTier';
import { StudioLogo } from './StudioLogo';

function createDragLogoShapes(): {
  letters: THREE.Shape[];
  triangle: THREE.Shape;
} {
  // D (x: -2.45 to -1.35)
  const dShape = new THREE.Shape();
  dShape.moveTo(-2.45, -0.42);
  dShape.lineTo(-1.62, -0.42);
  dShape.quadraticCurveTo(-1.35, -0.42, -1.35, 0);
  dShape.quadraticCurveTo(-1.35, 0.42, -1.62, 0.42);
  dShape.lineTo(-2.45, 0.42);
  dShape.closePath();

  const dHole = new THREE.Path();
  dHole.moveTo(-2.22, -0.23);
  dHole.lineTo(-1.72, -0.23);
  dHole.quadraticCurveTo(-1.58, -0.23, -1.58, 0);
  dHole.quadraticCurveTo(-1.58, 0.23, -1.72, 0.23);
  dHole.lineTo(-2.22, 0.23);
  dHole.closePath();
  dShape.holes.push(dHole);

  // R (x: -1.15 to -0.08)
  const rShape = new THREE.Shape();
  rShape.moveTo(-1.15, -0.42);
  rShape.lineTo(-0.92, -0.42);
  rShape.lineTo(-0.92, -0.06);
  rShape.lineTo(-0.62, -0.06);
  rShape.lineTo(-0.34, -0.42);
  rShape.lineTo(-0.06, -0.42);
  rShape.lineTo(-0.38, -0.02);
  rShape.quadraticCurveTo(-0.1, 0.04, -0.1, 0.22);
  rShape.quadraticCurveTo(-0.1, 0.42, -0.42, 0.42);
  rShape.lineTo(-1.15, 0.42);
  rShape.closePath();

  const rHole = new THREE.Path();
  rHole.moveTo(-0.92, 0.1);
  rHole.lineTo(-0.46, 0.1);
  rHole.quadraticCurveTo(-0.33, 0.1, -0.33, 0.2);
  rHole.quadraticCurveTo(-0.33, 0.26, -0.46, 0.26);
  rHole.lineTo(-0.92, 0.26);
  rHole.closePath();
  rShape.holes.push(rHole);

  // A (x: 0.06 to 1.24) - crossbar-less wide chevron
  const aShape = new THREE.Shape();
  aShape.moveTo(0.06, -0.42);
  aShape.lineTo(0.32, -0.42);
  aShape.lineTo(0.65, 0.14);
  aShape.lineTo(0.98, -0.42);
  aShape.lineTo(1.24, -0.42);
  aShape.lineTo(0.75, 0.42);
  aShape.lineTo(0.55, 0.42);
  aShape.closePath();

  // Inner Doom-green upward triangle inside A
  const triShape = new THREE.Shape();
  triShape.moveTo(0.46, -0.42);
  triShape.lineTo(0.84, -0.42);
  triShape.lineTo(0.65, -0.07);
  triShape.closePath();

  // G (x: 1.38 to 2.48)
  const gShape = new THREE.Shape();
  gShape.moveTo(1.82, 0.42);
  gShape.lineTo(2.46, 0.42);
  gShape.lineTo(2.46, 0.24);
  gShape.lineTo(1.86, 0.24);
  gShape.quadraticCurveTo(1.62, 0.24, 1.62, 0);
  gShape.quadraticCurveTo(1.62, -0.24, 1.86, -0.24);
  gShape.lineTo(2.26, -0.24);
  gShape.lineTo(2.26, -0.07);
  gShape.lineTo(1.94, -0.07);
  gShape.lineTo(1.94, 0.09);
  gShape.lineTo(2.48, 0.09);
  gShape.lineTo(2.48, -0.42);
  gShape.lineTo(1.82, -0.42);
  gShape.quadraticCurveTo(1.38, -0.42, 1.38, 0);
  gShape.quadraticCurveTo(1.38, 0.42, 1.82, 0.42);
  gShape.closePath();

  return { letters: [dShape, rShape, aShape, gShape], triangle: triShape };
}

function createSubtitleTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.font = '700 54px "Space Grotesk", sans-serif';
  ctx.textBaseline = 'middle';

  const leftText = 'INNOVATION  ';
  const rightText = 'STUDIO';
  const leftWidth = ctx.measureText(leftText).width;
  const rightWidth = ctx.measureText(rightText).width;
  const startX = (canvas.width - (leftWidth + rightWidth)) / 2;

  ctx.fillStyle = isDark ? '#EEF6F0' : '#060B08';
  ctx.fillText(leftText, startX, 80);

  const grad = ctx.createLinearGradient(startX + leftWidth, 0, startX + leftWidth + rightWidth, 0);
  grad.addColorStop(0, '#86EFAC');
  grad.addColorStop(0.5, '#24DC6D');
  grad.addColorStop(1, '#137A3D');
  ctx.fillStyle = grad;
  ctx.fillText(rightText, startX + leftWidth, 80);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function HeroCanvas3D() {
  const { resolvedTier, reportFpsSample, capabilities, theme } = usePerformance();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [rotOffset, setRotOffset] = useState({ x: 8, y: -12 });
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const targetRotRef = useRef({ x: 0.08, y: -0.18 });

  const useWebGL = resolvedTier !== 'lite' && capabilities.webglSupported;

  useEffect(() => {
    if (!useWebGL || !canvasHostRef.current || !containerRef.current) return;

    const host = canvasHostRef.current;
    const container = containerRef.current;
    let width = Math.max(host.clientWidth, 280);
    let height = Math.max(host.clientHeight, 280);

    const getHeroCamZ = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(40 / 2));
      return Math.max(6.8, 2.95 / (tanHalfFov * Math.max(aspect, 0.55)));
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 0.1, getHeroCamZ(width, height));

    const renderer = new THREE.WebGLRenderer({
      antialias: resolvedTier === 'ultra',
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(getTierDprCap(resolvedTier));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    // Doomsday portal lighting
    const ambient = new THREE.AmbientLight(0xd9f7e3, 1.15);
    scene.add(ambient);

    const doomPortalLight = new THREE.PointLight(0x24dc6d, 26, 18);
    doomPortalLight.position.set(0, 0.3, -1.8);
    scene.add(doomPortalLight);

    const armorKeyLight = new THREE.DirectionalLight(0xeef6f0, 2.3);
    armorKeyLight.position.set(4, 5, 6);
    scene.add(armorKeyLight);

    const emeraldRimLight = new THREE.DirectionalLight(0x22e56f, 2.4);
    emeraldRimLight.position.set(-4, -2, 3);
    scene.add(emeraldRimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 3D Extruded DRAG Logo
    const { letters, triangle } = createDragLogoShapes();
    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: resolvedTier === 'ultra' ? 3 : 1,
      curveSegments: resolvedTier === 'ultra' ? 14 : 6,
    };

    const letterMat = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0xd9e6de : 0x16221b,
      metalness: 0.82,
      roughness: 0.22,
    });

    const triangleMat = new THREE.MeshStandardMaterial({
      color: 0x24dc6d,
      emissive: 0x137a3d,
      emissiveIntensity: 0.85,
      metalness: 0.35,
      roughness: 0.22,
    });

    const logoGroup = new THREE.Group();
    logoGroup.position.set(0, 0.22, 0.15);
    rootGroup.add(logoGroup);

    const letterGeos: THREE.ExtrudeGeometry[] = [];
    letters.forEach((shape) => {
      const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
      geo.translate(0, 0, -0.12);
      letterGeos.push(geo);
      const mesh = new THREE.Mesh(geo, letterMat);
      logoGroup.add(mesh);
    });

    const triGeo = new THREE.ExtrudeGeometry(triangle, extrudeSettings);
    triGeo.translate(0, 0, -0.1);
    const triMesh = new THREE.Mesh(triGeo, triangleMat);
    logoGroup.add(triMesh);

    // 3D INNOVATION STUDIO nameplate below DRAG
    const subTex = createSubtitleTexture(theme === 'dark');
    const subGeo = new THREE.PlaneGeometry(3.8, 0.58);
    const subMat = new THREE.MeshBasicMaterial({
      map: subTex,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const subMesh = new THREE.Mesh(subGeo, subMat);
    subMesh.position.set(0, -0.58, 0.22);
    rootGroup.add(subMesh);

    // Swirling Doomsday emerald portal rings behind the 3D DRAG logo
    const ringSegs = resolvedTier === 'ultra' ? 64 : 36;
    const portalOuterGeo = new THREE.TorusGeometry(2.55, 0.032, 10, ringSegs);
    const portalOuterMat = new THREE.MeshStandardMaterial({
      color: 0x24dc6d,
      emissive: 0x137a3d,
      emissiveIntensity: 0.95,
      roughness: 0.25,
    });
    const portalOuter = new THREE.Mesh(portalOuterGeo, portalOuterMat);
    portalOuter.position.z = -0.75;
    rootGroup.add(portalOuter);

    const portalInnerGeo = new THREE.TorusGeometry(2.12, 0.022, 10, ringSegs);
    const portalInnerMat = new THREE.MeshStandardMaterial({
      color: 0xb6c7bd,
      emissive: 0x0f5132,
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.25,
    });
    const portalInner = new THREE.Mesh(portalInnerGeo, portalInnerMat);
    portalInner.position.z = -0.55;
    rootGroup.add(portalInner);

    // Portal glow disc
    const discGeo = new THREE.RingGeometry(0.9, 2.5, ringSegs);
    const discMat = new THREE.MeshBasicMaterial({
      color: 0x16a34a,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
    });
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.position.z = -0.9;
    rootGroup.add(discMesh);

    // Doomsday emerald energy sparks
    const particleCount = resolvedTier === 'ultra' ? 140 : 60;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.8 + Math.random() * 1.4;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2.2 - 0.3;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x4ade80,
      size: resolvedTier === 'ultra' ? 0.05 : 0.06,
      transparent: true,
      opacity: 0.72,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    rootGroup.add(particles);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        width = Math.max(entry.contentRect.width, 240);
        height = Math.max(entry.contentRect.height, 240);
        camera.aspect = width / height;
        camera.position.z = getHeroCamZ(width, height);
        camera.updateProjectionMatrix();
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
    let frameCount = 0;
    let fpsAccumulator = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!isVisible || document.hidden) return;

      elapsed += dt;
      frameCount += 1;
      fpsAccumulator += dt;
      if (fpsAccumulator >= 0.9) {
        reportFpsSample(frameCount / fpsAccumulator);
        frameCount = 0;
        fpsAccumulator = 0;
      }

      if (!dragRef.current.active) {
        // Gentle figure-eight sway so the DRAG logo stays legible front-on while showing 3D extrusion depth
        targetRotRef.current.y = Math.sin(elapsed * 0.65) * 0.28;
        targetRotRef.current.x = Math.cos(elapsed * 0.5) * 0.1;
      }

      rootGroup.rotation.x += (targetRotRef.current.x - rootGroup.rotation.x) * 0.08;
      rootGroup.rotation.y += (targetRotRef.current.y - rootGroup.rotation.y) * 0.08;

      portalOuter.rotation.z = elapsed * 0.28;
      portalInner.rotation.z = -elapsed * 0.36;
      portalInner.rotation.y = Math.sin(elapsed * 0.5) * 0.18;
      particles.rotation.z = elapsed * 0.12;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      letterGeos.forEach((g) => g.dispose());
      triGeo.dispose();
      letterMat.dispose();
      triangleMat.dispose();
      subGeo.dispose();
      subMat.dispose();
      subTex.dispose();
      portalOuterGeo.dispose();
      portalOuterMat.dispose();
      portalInnerGeo.dispose();
      portalInnerMat.dispose();
      discGeo.dispose();
      discMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [useWebGL, resolvedTier, theme, reportFpsSample]);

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
      targetRotRef.current.y = Math.max(-1.1, Math.min(1.1, targetRotRef.current.y + dx * 0.008));
      targetRotRef.current.x = Math.max(-0.7, Math.min(0.7, targetRotRef.current.x + dy * 0.008));
    } else {
      setRotOffset((prev) => ({
        x: Math.max(-22, Math.min(22, prev.x - dy * 0.25)),
        y: Math.max(-30, Math.min(30, prev.y + dx * 0.25)),
      }));
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleReset = () => {
    dragRef.current.active = false;
    targetRotRef.current = { x: 0.08, y: -0.18 };
    setRotOffset({ x: 8, y: -12 });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = 0.2;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      targetRotRef.current.y = Math.max(-1.1, targetRotRef.current.y - step);
      setRotOffset((p) => ({ ...p, y: Math.max(-30, p.y - 8) }));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      targetRotRef.current.y = Math.min(1.1, targetRotRef.current.y + step);
      setRotOffset((p) => ({ ...p, y: Math.min(30, p.y + 8) }));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      targetRotRef.current.x = Math.max(-0.7, targetRotRef.current.x - step);
      setRotOffset((p) => ({ ...p, x: Math.min(22, p.x + 6) }));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      targetRotRef.current.x = Math.min(0.7, targetRotRef.current.x + step);
      setRotOffset((p) => ({ ...p, x: Math.max(-22, p.x - 6) }));
    }
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label="Interactive DRAG Innovation Studio Emblem. Drag or use arrow keys to tilt."
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ touchAction: 'pan-y' }}
      className="armor-panel relative w-full h-[360px] sm:h-[420px] lg:h-[500px] rounded-2xl border border-[var(--border-accent)] bg-[var(--bg-surface)] overflow-hidden select-none cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
    >
      {/* Doomsday portal radial halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 doomsday-portal-bg"
      />

      {useWebGL ? (
        <div ref={canvasHostRef} className="w-full h-full relative z-10" />
      ) : (
        <div className="w-full h-full relative z-10 flex items-center justify-center p-6 perspective-stage">
          <div
            className="preserve-3d relative rounded-2xl border border-[var(--border-accent)] bg-[var(--bg-canvas)]/80 px-8 py-10 shadow-2xl transition-transform duration-300 ease-out animate-css-3d-float"
            style={{
              transform: `rotateX(${rotOffset.x}deg) rotateY(${rotOffset.y}deg)`,
            }}
          >
            <div style={{ transform: 'translateZ(28px)' }}>
              <StudioLogo size="hero" />
            </div>
          </div>
        </div>
      )}

      <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-md px-3 py-1.5 text-xs text-[var(--text-secondary)]">
          {useWebGL ? (
            <Cube size={15} weight="duotone" className="text-[var(--accent-primary)]" />
          ) : (
            <HandGrabbing size={15} weight="duotone" className="text-[var(--accent-primary)]" />
          )}
          <span>{useWebGL ? 'DRAG Emblem - drag to tilt' : 'Spatial Emblem fallback'}</span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleReset();
          }}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-md px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-accent)] transition-colors cursor-pointer"
          aria-label="Reset emblem orientation"
        >
          <ArrowsClockwise size={14} weight="bold" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
