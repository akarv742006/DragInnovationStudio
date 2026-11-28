import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { Play } from '@phosphor-icons/react';
import { usePerformance } from '../context/PerformanceContext';
import { getTierDprCap } from '../utils/deviceTier';
import { createIntroAudio, IntroAudioController } from '../utils/introAudio';

interface CinematicIntroProps {
  onComplete: () => void;
}

interface LetterSpec {
  id: 'D' | 'R' | 'A' | 'G';
  finalX: number;
  startX: number;
  startY: number;
  startZ: number;
  startRot: [number, number, number];
  startDelay: number;
}

const LETTER_SPECS: LetterSpec[] = [
  {
    id: 'D',
    finalX: -2.02,
    startX: -4.2,
    startY: 1.5,
    startZ: -52,
    startRot: [0.45, -1.65, 0.24],
    startDelay: 0.4,
  },
  {
    id: 'R',
    finalX: -0.68,
    startX: -1.7,
    startY: -1.8,
    startZ: -56,
    startRot: [-0.38, 1.85, -0.2],
    startDelay: 2.4,
  },
  {
    id: 'A',
    finalX: 0.7,
    startX: 1.9,
    startY: 1.7,
    startZ: -60,
    startRot: [0.48, -1.9, 0.16],
    startDelay: 4.4,
  },
  {
    id: 'G',
    finalX: 2.06,
    startX: 4.3,
    startY: -1.5,
    startZ: -64,
    startRot: [-0.42, 1.7, -0.24],
    startDelay: 6.4,
  },
];

function buildCenteredLetterGeometry(
  id: 'D' | 'R' | 'A' | 'G',
  extrudeOpts: THREE.ExtrudeGeometryOptions
): {
  mainGeo: THREE.ExtrudeGeometry;
  triGeo?: THREE.ExtrudeGeometry;
} {
  let shape: THREE.Shape;
  let triShape: THREE.Shape | undefined;

  if (id === 'D') {
    shape = new THREE.Shape();
    shape.moveTo(-0.56, -0.48);
    shape.lineTo(0.28, -0.48);
    shape.quadraticCurveTo(0.58, -0.48, 0.58, 0);
    shape.quadraticCurveTo(0.58, 0.48, 0.28, 0.48);
    shape.lineTo(-0.56, 0.48);
    shape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.32, -0.26);
    hole.lineTo(0.2, -0.26);
    hole.quadraticCurveTo(0.35, -0.26, 0.35, 0);
    hole.quadraticCurveTo(0.35, 0.26, 0.2, 0.26);
    hole.lineTo(-0.32, 0.26);
    hole.closePath();
    shape.holes.push(hole);
  } else if (id === 'R') {
    shape = new THREE.Shape();
    shape.moveTo(-0.56, -0.48);
    shape.lineTo(-0.32, -0.48);
    shape.lineTo(-0.32, -0.06);
    shape.lineTo(0.0, -0.06);
    shape.lineTo(0.3, -0.48);
    shape.lineTo(0.58, -0.48);
    shape.lineTo(0.24, -0.02);
    shape.quadraticCurveTo(0.54, 0.05, 0.54, 0.25);
    shape.quadraticCurveTo(0.54, 0.48, 0.2, 0.48);
    shape.lineTo(-0.56, 0.48);
    shape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.32, 0.12);
    hole.lineTo(0.16, 0.12);
    hole.quadraticCurveTo(0.3, 0.12, 0.3, 0.23);
    hole.quadraticCurveTo(0.3, 0.3, 0.16, 0.3);
    hole.lineTo(-0.32, 0.3);
    hole.closePath();
    shape.holes.push(hole);
  } else if (id === 'A') {
    shape = new THREE.Shape();
    shape.moveTo(-0.62, -0.48);
    shape.lineTo(-0.35, -0.48);
    shape.lineTo(0, 0.16);
    shape.lineTo(0.35, -0.48);
    shape.lineTo(0.62, -0.48);
    shape.lineTo(0.11, 0.48);
    shape.lineTo(-0.11, 0.48);
    shape.closePath();

    triShape = new THREE.Shape();
    triShape.moveTo(-0.2, -0.48);
    triShape.lineTo(0.2, -0.48);
    triShape.lineTo(0, -0.08);
    triShape.closePath();
  } else {
    shape = new THREE.Shape();
    shape.moveTo(-0.12, 0.48);
    shape.lineTo(0.56, 0.48);
    shape.lineTo(0.56, 0.28);
    shape.lineTo(-0.08, 0.28);
    shape.quadraticCurveTo(-0.34, 0.28, -0.34, 0);
    shape.quadraticCurveTo(-0.34, -0.28, -0.08, -0.28);
    shape.lineTo(0.34, -0.28);
    shape.lineTo(0.34, -0.08);
    shape.lineTo(0.02, -0.08);
    shape.lineTo(0.02, 0.1);
    shape.lineTo(0.58, 0.1);
    shape.lineTo(0.58, -0.48);
    shape.lineTo(-0.12, -0.48);
    shape.quadraticCurveTo(-0.58, -0.48, -0.58, 0);
    shape.quadraticCurveTo(-0.58, 0.48, -0.12, 0.48);
    shape.closePath();
  }

  const mainGeo = new THREE.ExtrudeGeometry(shape, extrudeOpts);
  mainGeo.translate(0, 0, -(extrudeOpts.depth ?? 0.34) * 0.5);
  mainGeo.computeVertexNormals();

  let triGeo: THREE.ExtrudeGeometry | undefined;
  if (triShape) {
    triGeo = new THREE.ExtrudeGeometry(triShape, {
      ...extrudeOpts,
      depth: (extrudeOpts.depth ?? 0.34) * 0.92,
    });
    triGeo.translate(0, 0, -(extrudeOpts.depth ?? 0.34) * 0.46);
    triGeo.computeVertexNormals();
  }

  return { mainGeo, triGeo };
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const { resolvedTier, capabilities } = usePerformance();
  const overlayRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const cssStageRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<IntroAudioController | null>(null);
  const completedRef = useRef(false);
  const masterTlRef = useRef<gsap.core.Timeline | null>(null);
  const [introStarted, setIntroStarted] = useState(false);

  const useWebGL =
    !capabilities.prefersReducedMotion &&
    resolvedTier !== 'lite' &&
    capabilities.webglSupported;

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  // Lock page scroll while intro plays
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Initialize Web Audio; start immediately only if browser allows autoplay, otherwise wait for first tap/click/key
  useEffect(() => {
    if (capabilities.prefersReducedMotion) {
      setIntroStarted(true);
      return;
    }

    const audio = createIntroAudio();
    audioRef.current = audio;

    let cancelled = false;
    audio.unlock().then((ok) => {
      if (!cancelled && ok) {
        setIntroStarted(true);
      }
    });

    const handleUserLaunch = () => {
      audio.unlock().then(() => {
        if (!cancelled) setIntroStarted(true);
      });
    };

    window.addEventListener('click', handleUserLaunch, { once: true });
    window.addEventListener('touchend', handleUserLaunch, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('click', handleUserLaunch);
      window.removeEventListener('touchend', handleUserLaunch);
      audio.dispose();
      audioRef.current = null;
    };
  }, [capabilities.prefersReducedMotion]);

  // Enter / Space launches intro when waiting for audio gesture
  useEffect(() => {
    if (introStarted) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && audioRef.current) {
        e.preventDefault();
        audioRef.current.unlock().then(() => setIntroStarted(true));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [introStarted]);

  // 1. Real Three.js + GSAP 3D Letter-Train Sequence
  useEffect(() => {
    if (!useWebGL || !canvasHostRef.current || !overlayRef.current) return;

    const host = canvasHostRef.current;
    const overlayEl = overlayRef.current;
    let width = Math.max(host.clientWidth, 300);
    let height = Math.max(host.clientHeight, 300);

    const getFramedCameraZ = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(46 / 2));
      const zForWidth = 3.05 / (tanHalfFov * Math.max(aspect, 0.38));
      const zForHeight = 2.1 / tanHalfFov;
      return Math.max(6.8, zForWidth, zForHeight);
    };

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030504, 0.016);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 140);
    let baseCamZ = getFramedCameraZ(width, height);
    camera.position.set(0, -0.3, baseCamZ + 1.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: resolvedTier === 'ultra',
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(getTierDprCap(resolvedTier));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = resolvedTier === 'ultra';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    // Procedural PBR Studio Reflections (no external HDR network load)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    // Cinematic 3-point + sweeping spotlight setup
    const ambient = new THREE.AmbientLight(0xd9efe2, 0.45);
    scene.add(ambient);

    const sweepSpot = new THREE.SpotLight(0xffffff, 95, 45, Math.PI / 4, 0.55, 1.4);
    sweepSpot.position.set(-8, 4.5, 8);
    sweepSpot.castShadow = resolvedTier === 'ultra';
    sweepSpot.shadow.mapSize.set(1024, 1024);
    scene.add(sweepSpot);
    scene.add(sweepSpot.target);

    const emeraldBackLight = new THREE.PointLight(0x24dc6d, 42, 28);
    emeraldBackLight.position.set(0, 0.5, -3.5);
    scene.add(emeraldBackLight);

    const warmRimLight = new THREE.DirectionalLight(0xfef3c7, 1.6);
    warmRimLight.position.set(5, -3, 4);
    scene.add(warmRimLight);

    // Reflective shadow-catching floor plane far beneath letters
    const floorGeo = new THREE.PlaneGeometry(40, 80);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x050806,
      metalness: 0.75,
      roughness: 0.35,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -1.35, -18);
    floor.receiveShadow = resolvedTier === 'ultra';
    scene.add(floor);

    // Metallic & Emerald PBR Materials
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xe6efe9,
      metalness: 0.92,
      roughness: 0.16,
      envMapIntensity: 1.45,
    });

    const emeraldCoreMat = new THREE.MeshStandardMaterial({
      color: 0x24dc6d,
      emissive: 0x137a3d,
      emissiveIntensity: 0.9,
      metalness: 0.55,
      roughness: 0.2,
    });

    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.38,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: resolvedTier === 'ultra' ? 4 : 2,
      curveSegments: resolvedTier === 'ultra' ? 16 : 8,
    };

    // Build 4 completely independent 3D letter groups + motion-blur velocity streaks
    const letterGroups: Array<{
      spec: LetterSpec;
      group: THREE.Group;
      streakMat: THREE.MeshBasicMaterial;
      streakGroup: THREE.Group;
      geos: THREE.BufferGeometry[];
    }> = [];

    LETTER_SPECS.forEach((spec) => {
      const group = new THREE.Group();
      group.position.set(spec.startX, spec.startY, spec.startZ);
      group.rotation.set(...spec.startRot);
      group.scale.setScalar(0.65);

      const { mainGeo, triGeo } = buildCenteredLetterGeometry(spec.id, extrudeOpts);
      const geos: THREE.BufferGeometry[] = [mainGeo];

      const mesh = new THREE.Mesh(mainGeo, metalMat);
      mesh.castShadow = resolvedTier === 'ultra';
      mesh.receiveShadow = resolvedTier === 'ultra';
      group.add(mesh);

      if (triGeo) {
        geos.push(triGeo);
        const triMesh = new THREE.Mesh(triGeo, emeraldCoreMat);
        triMesh.castShadow = resolvedTier === 'ultra';
        group.add(triMesh);
      }

      // Lightweight motion-blur trailing ghost streaks behind each rushing letter
      const streakGroup = new THREE.Group();
      const streakMat = new THREE.MeshBasicMaterial({
        color: spec.id === 'A' ? 0x24dc6d : 0xa7f3d0,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });

      for (let s = 1; s <= 3; s++) {
        const ghost = new THREE.Mesh(mainGeo, streakMat);
        ghost.position.z = -s * 0.72;
        ghost.scale.set(1, 1, 1 + s * 0.35);
        streakGroup.add(ghost);
      }
      group.add(streakGroup);

      scene.add(group);
      letterGroups.push({ spec, group, streakMat, streakGroup, geos });
    });

    // Final Impact Shockwave Ring
    const ringGeo = new THREE.TorusGeometry(1.1, 0.04, 12, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x24dc6d,
      transparent: true,
      opacity: 0,
    });
    const shockwaveRing = new THREE.Mesh(ringGeo, ringMat);
    shockwaveRing.position.set(0, 0, -0.2);
    scene.add(shockwaveRing);

    // Deep-space tunnel star/ember particles rushing past the camera
    const starCount = resolvedTier === 'ultra' ? 220 : 95;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 26;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      starPositions[i * 3 + 2] = -Math.random() * 68;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0x86efac,
      size: 0.09,
      transparent: true,
      opacity: 0.65,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // Camera tracking & shake state
    const camRig = {
      x: 0,
      y: -0.35,
      z: baseCamZ + 1.4,
      lookX: 0,
      lookY: 0,
      lookZ: -12,
      shakeX: 0,
      shakeY: 0,
    };

    // GSAP Sequential Cinematic Train Choreography (starts once audio is unlocked)
    let gsapCtx: gsap.Context | null = null;
    if (introStarted) {
      gsapCtx = gsap.context(() => {
      const master = gsap.timeline({
        onComplete: finishIntro,
      });
      masterTlRef.current = master;

      // Camera approach & tracking across the 4 arriving letters (2s interval per letter)
      master.to(
        camRig,
        {
          x: -0.55,
          y: 0.08,
          z: baseCamZ + 0.35,
          lookZ: 0,
          duration: 2.0,
          ease: 'power2.out',
        },
        0
      );

      master.to(
        camRig,
        {
          x: 0.45,
          y: 0.12,
          duration: 4.4,
          ease: 'sine.inOut',
        },
        2.0
      );

      master.to(
        camRig,
        {
          x: 0,
          y: 0.05,
          z: baseCamZ,
          duration: 1.1,
          ease: 'power2.out',
        },
        6.4
      );

      // Independent timeline per 3D letter (D -> R -> A -> G)
      letterGroups.forEach(({ spec, group, streakMat }, idx) => {
        const letterTl = gsap.timeline();

        // Trigger whoosh sound as this letter begins charging down the Z corridor
        letterTl.call(() => audioRef.current?.triggerWhoosh(idx), [], 0);

        // Phase 1: Charge forward from deep Z (-52..-64) toward camera (+1.35)
        letterTl.to(
          group.position,
          {
            x: spec.finalX * 1.06,
            y: 0,
            z: 1.35,
            duration: 0.86,
            ease: 'power3.in',
          },
          0
        );

        letterTl.to(
          group.rotation,
          {
            x: 0,
            y: 0,
            z: 0,
            duration: 0.86,
            ease: 'power2.out',
          },
          0
        );

        letterTl.to(
          group.scale,
          {
            x: 1.06,
            y: 1.06,
            z: 1.06,
            duration: 0.86,
            ease: 'power2.in',
          },
          0
        );

        // Motion-blur ghost streaks intensify during peak velocity
        letterTl.to(
          streakMat,
          {
            opacity: 0.42,
            duration: 0.42,
            ease: 'power2.in',
          },
          0.25
        );

        // Phase 2: Lock cleanly into final position
        letterTl.call(() => audioRef.current?.triggerLetterLock(idx), [], 0.86);

        letterTl.to(
          group.position,
          {
            x: spec.finalX,
            y: 0,
            z: 0,
            duration: 0.36,
            ease: 'back.out(1.8)',
          },
          0.86
        );

        letterTl.to(
          group.scale,
          {
            x: 1,
            y: 1,
            z: 1,
            duration: 0.36,
            ease: 'back.out(1.8)',
          },
          0.86
        );

        letterTl.to(
          streakMat,
          {
            opacity: 0,
            duration: 0.25,
            ease: 'power2.out',
          },
          0.86
        );

        master.add(letterTl, spec.startDelay);
      });

      // Final Impact once G locks in (6.4 + 0.86 + 0.36 = 7.62s)
      const impactTime = 7.62;
      master.call(() => audioRef.current?.triggerFinalImpact(), [], impactTime);

      // Subtle decaying camera shake
      master.to(
        camRig,
        {
          shakeX: 0.14,
          shakeY: 0.1,
          duration: 0.06,
          repeat: 7,
          yoyo: true,
          ease: 'sine.inOut',
          onComplete: () => {
            camRig.shakeX = 0;
            camRig.shakeY = 0;
          },
        },
        impactTime
      );

      // Shockwave ring expansion + emerald burst
      master.fromTo(
        shockwaveRing.scale,
        { x: 0.5, y: 0.5, z: 0.5 },
        { x: 6.5, y: 6.5, z: 1, duration: 1.05, ease: 'power3.out' },
        impactTime
      );
      master.fromTo(
        ringMat,
        { opacity: 0.9 },
        { opacity: 0, duration: 1.05, ease: 'power2.out' },
        impactTime
      );

      // Dramatic sweeping spotlight across metallic bevels
      master.to(
        sweepSpot.position,
        {
          x: 9,
          duration: 1.4,
          ease: 'power2.inOut',
        },
        impactTime - 0.15
      );

      // Smooth final zoom & curtain fade into portfolio homepage
      const exitTime = 9.25;
      master.to(
        camRig,
        {
          z: baseCamZ - 1.8,
          duration: 0.85,
          ease: 'power2.in',
        },
        exitTime
      );

      master.to(
        overlayEl,
        {
          opacity: 0,
          duration: 0.78,
          ease: 'power2.inOut',
        },
        exitTime + 0.08
      );
      }, overlayRef);
    }

    // Resize handling (adapts camera distance dynamically on mobile rotation, tablet, and laptop)
    const resizeObs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        width = Math.max(entry.contentRect.width, 280);
        height = Math.max(entry.contentRect.height, 280);
        const nextBaseZ = getFramedCameraZ(width, height);
        const zDelta = nextBaseZ - baseCamZ;
        baseCamZ = nextBaseZ;
        camRig.z += zDelta;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(getTierDprCap(resolvedTier));
        renderer.setSize(width, height);
      }
    });
    resizeObs.observe(host);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (document.hidden) return;

      // Advance space tunnel particles toward viewer
      const posAttr = starGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < starCount; i++) {
        let z = posAttr.getZ(i) + dt * 16;
        if (z > 4) z = -66;
        posAttr.setZ(i, z);
      }
      posAttr.needsUpdate = true;

      camera.position.set(
        camRig.x + camRig.shakeX,
        camRig.y + camRig.shakeY,
        camRig.z
      );
      camera.lookAt(camRig.lookX, camRig.lookY, camRig.lookZ);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      gsapCtx?.revert();
      resizeObs.disconnect();
      letterGroups.forEach(({ geos, streakMat }) => {
        geos.forEach((g) => g.dispose());
        streakMat.dispose();
      });
      metalMat.dispose();
      emeraldCoreMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [useWebGL, resolvedTier, introStarted]);

  // 2. GSAP CSS-3D Fallback when WebGL is disabled / Lite mode / Reduced Motion
  useEffect(() => {
    if (useWebGL || !overlayRef.current || !introStarted) return;

    const overlayEl = overlayRef.current;
    const reduce = capabilities.prefersReducedMotion;

    const gsapCtx = gsap.context(() => {
      const master = gsap.timeline({
        onComplete: finishIntro,
      });
      masterTlRef.current = master;

      if (reduce) {
        master.fromTo('.css-drag-letter', { opacity: 0 }, { opacity: 1, duration: 0.45 });
        master.to(overlayEl, { opacity: 0, duration: 0.45 }, 1.1);
        return;
      }

      const letters = gsap.utils.toArray<HTMLElement>('.css-drag-letter');
      letters.forEach((el, idx) => {
        master.call(() => audioRef.current?.triggerWhoosh(idx), [], 0.4 + idx * 2.0);
        master.fromTo(
          el,
          {
            opacity: 0,
            z: -1400,
            scale: 0.35,
            rotateY: idx % 2 === 0 ? -45 : 45,
          },
          {
            opacity: 1,
            z: 0,
            scale: 1,
            rotateY: 0,
            duration: 0.85,
            ease: 'back.out(1.6)',
          },
          0.4 + idx * 2.0
        );
        master.call(() => audioRef.current?.triggerLetterLock(idx), [], 0.4 + idx * 2.0 + 0.8);
      });

      if (cssStageRef.current) {
        master.call(() => audioRef.current?.triggerFinalImpact(), [], 7.25);
        master.to(
          cssStageRef.current,
          {
            x: 8,
            y: -6,
            duration: 0.05,
            repeat: 5,
            yoyo: true,
          },
          7.25
        );
      }

      master.to(
        overlayEl,
        {
          opacity: 0,
          duration: 0.65,
          ease: 'power2.inOut',
        },
        8.75
      );
    }, overlayRef);

    return () => gsapCtx.revert();
  }, [useWebGL, capabilities.prefersReducedMotion, introStarted]);

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="DRAG cinematic title reveal"
      className="fixed inset-0 z-50 min-h-[100dvh] bg-[#020403] overflow-hidden flex items-center justify-center select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(34,229,111,0.22)_0%,rgba(19,122,61,0.12)_35%,#020403_75%)]"
      />

      {useWebGL ? (
        <div ref={canvasHostRef} className="relative z-10 w-full h-full" />
      ) : (
        <div className="relative z-10 w-full h-full flex items-center justify-center px-4 perspective-stage">
          <div
            ref={cssStageRef}
            className="preserve-3d flex items-center justify-center gap-3 sm:gap-6"
          >
            {(['D', 'R', 'A', 'G'] as const).map((char) => (
              <span
                key={char}
                className="css-drag-letter inline-block font-display text-6xl sm:text-8xl lg:text-9xl font-bold text-[#EEF6F0]"
                style={{
                  textShadow:
                    char === 'A'
                      ? '0 4px 0 #137A3D, 0 12px 32px rgba(36, 220, 109, 0.55)'
                      : '0 4px 0 #2A3F32, 0 12px 28px rgba(36, 220, 109, 0.35)',
                }}
              >
                {char}
              </span>
            ))}
          </div>
        </div>
      )}

      {!introStarted && !capabilities.prefersReducedMotion && (
        <div className="fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center pointer-events-none">
          <button
            type="button"
            onClick={() => {
              audioRef.current?.unlock().then(() => setIntroStarted(true));
            }}
            className="pointer-events-auto group inline-flex items-center gap-3 rounded-xl border border-[var(--border-accent)] bg-[#09140D]/90 px-7 py-4 text-base sm:text-lg font-display font-bold tracking-wider uppercase text-[#EEF6F0] shadow-[0_0_40px_rgba(36,220,109,0.28)] hover:bg-[#137A3D] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Play size={20} weight="fill" className="text-[#24DC6D] group-hover:text-white" />
            <span>Enter DRAG Experience</span>
          </button>
          <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-[#8CA897]">
            Tap anywhere to launch with sound
          </p>
        </div>
      )}
    </div>
  );
}
