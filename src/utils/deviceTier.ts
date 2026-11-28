export type GraphicsPreference = 'auto' | 'ultra' | 'balanced' | 'lite';
export type ResolvedGraphicsTier = 'ultra' | 'balanced' | 'lite';

export interface DeviceCapabilityProfile {
  webglSupported: boolean;
  isTouchDevice: boolean;
  prefersReducedMotion: boolean;
  logicalCores: number;
  deviceMemoryGb: number | null;
  recommendedTier: ResolvedGraphicsTier;
  systemLabel: string;
}

let cachedWebglSupport: boolean | null = null;

export function detectWebGLSupport(): boolean {
  if (cachedWebglSupport !== null) return cachedWebglSupport;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    cachedWebglSupport = false;
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'default', failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl', { powerPreference: 'default', failIfMajorPerformanceCaveat: true });

    if (!gl) {
      cachedWebglSupport = false;
      return false;
    }

    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) {
      loseExt.loseContext();
    }
    cachedWebglSupport = true;
    return true;
  } catch {
    cachedWebglSupport = false;
    return false;
  }
}

export function detectDeviceCapabilities(): DeviceCapabilityProfile {
  if (typeof window === 'undefined') {
    return {
      webglSupported: false,
      isTouchDevice: false,
      prefersReducedMotion: false,
      logicalCores: 4,
      deviceMemoryGb: null,
      recommendedTier: 'lite',
      systemLabel: 'Universal Fallback',
    };
  }

  const webglSupported = detectWebGLSupport();
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice =
    window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  const logicalCores = navigator.hardwareConcurrency || 4;
  const navWithMem = navigator as Navigator & { deviceMemory?: number };
  const deviceMemoryGb = typeof navWithMem.deviceMemory === 'number' ? navWithMem.deviceMemory : null;

  const ua = navigator.userAgent.toLowerCase();
  let osName = 'Desktop';
  if (/android/.test(ua)) osName = 'Android';
  else if (/iphone|ipad|ipod/.test(ua)) osName = 'iOS';
  else if (/win/.test(ua)) osName = 'Windows';
  else if (/mac/.test(ua)) osName = 'macOS';
  else if (/linux/.test(ua)) osName = 'Linux';

  let recommendedTier: ResolvedGraphicsTier = 'ultra';

  if (!webglSupported || prefersReducedMotion) {
    recommendedTier = 'lite';
  } else if (
    isTouchDevice ||
    logicalCores <= 4 ||
    (deviceMemoryGb !== null && deviceMemoryGb <= 4)
  ) {
    recommendedTier = 'balanced';
  }

  const systemLabel = `${osName} ${webglSupported ? 'WebGL' : 'CSS-Spatial'}`;

  return {
    webglSupported,
    isTouchDevice,
    prefersReducedMotion,
    logicalCores,
    deviceMemoryGb,
    recommendedTier,
    systemLabel,
  };
}

export function getTierDprCap(tier: ResolvedGraphicsTier): number {
  if (typeof window === 'undefined') return 1;
  const nativeDpr = window.devicePixelRatio || 1;
  if (tier === 'ultra') return Math.min(nativeDpr, 1.75);
  if (tier === 'balanced') return Math.min(nativeDpr, 1.25);
  return 1;
}

