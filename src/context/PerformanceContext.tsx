import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  detectDeviceCapabilities,
  DeviceCapabilityProfile,
  GraphicsPreference,
  ResolvedGraphicsTier,
} from '../utils/deviceTier';

export type ThemeMode = 'dark' | 'light';

interface PerformanceContextValue {
  preference: GraphicsPreference;
  setPreference: (pref: GraphicsPreference) => void;
  resolvedTier: ResolvedGraphicsTier;
  capabilities: DeviceCapabilityProfile;
  fps: number;
  reportFpsSample: (sampleFps: number) => void;
  autoDowngraded: boolean;
  theme: ThemeMode;
  toggleTheme: () => void;
}

const PerformanceContext = createContext<PerformanceContextValue | null>(null);

export function PerformanceProvider({ children }: { children: React.ReactNode }) {
  const [capabilities, setCapabilities] = useState<DeviceCapabilityProfile>(() =>
    detectDeviceCapabilities()
  );
  const [preference, setPreferenceState] = useState<GraphicsPreference>('auto');
  const [autoTierOverride, setAutoTierOverride] = useState<ResolvedGraphicsTier | null>(null);
  const [fps, setFps] = useState<number>(60);
  const [lowFpsStreak, setLowFpsStreak] = useState<number>(0);
  const [theme, setTheme] = useState<ThemeMode>('dark');

  useEffect(() => {
    const mediaMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = () => {
      setCapabilities(detectDeviceCapabilities());
    };
    mediaMotion.addEventListener('change', handleMotionChange);
    return () => mediaMotion.removeEventListener('change', handleMotionChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#030504' : '#EAF3EC');
    }
  }, [theme]);

  const setPreference = useCallback((pref: GraphicsPreference) => {
    setPreferenceState(pref);
    setAutoTierOverride(null);
    setLowFpsStreak(0);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const resolvedTier: ResolvedGraphicsTier = useMemo(() => {
    if (preference !== 'auto') {
      if (preference !== 'lite' && !capabilities.webglSupported) {
        return 'lite';
      }
      return preference;
    }
    return autoTierOverride ?? capabilities.recommendedTier;
  }, [preference, autoTierOverride, capabilities]);

  const reportFpsSample = useCallback(
    (sampleFps: number) => {
      const clamped = Math.round(Math.min(120, Math.max(1, sampleFps)));
      setFps(clamped);

      if (preference !== 'auto') return;

      if (clamped < 28) {
        setLowFpsStreak((prev) => {
          const next = prev + 1;
          if (next >= 3) {
            setAutoTierOverride((current) => {
              const effective = current ?? capabilities.recommendedTier;
              if (effective === 'ultra') return 'balanced';
              if (effective === 'balanced') return 'lite';
              return 'lite';
            });
            return 0;
          }
          return next;
        });
      } else {
        setLowFpsStreak(0);
      }
    },
    [preference, capabilities.recommendedTier]
  );

  // Keep reference to lowFpsStreak cleanly used in debug/state if needed
  void lowFpsStreak;

  const value = useMemo<PerformanceContextValue>(
    () => ({
      preference,
      setPreference,
      resolvedTier,
      capabilities,
      fps,
      reportFpsSample,
      autoDowngraded: autoTierOverride !== null,
      theme,
      toggleTheme,
    }),
    [
      preference,
      setPreference,
      resolvedTier,
      capabilities,
      fps,
      reportFpsSample,
      autoTierOverride,
      theme,
      toggleTheme,
    ]
  );

  return <PerformanceContext.Provider value={value}>{children}</PerformanceContext.Provider>;
}

export function usePerformance(): PerformanceContextValue {
  const ctx = useContext(PerformanceContext);
  if (!ctx) {
    throw new Error('usePerformance must be used inside PerformanceProvider');
  }
  return ctx;
}

