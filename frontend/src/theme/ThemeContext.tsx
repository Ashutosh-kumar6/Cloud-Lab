import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

export type Theme = 'dark' | 'light' | 'eye' | 'system';
export type ResolvedTheme = 'dark' | 'light' | 'eye';

export interface ThemeContextType {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  // Auto Eye Protection Schedule
  autoEyeEnabled: boolean;
  setAutoEyeEnabled: (enabled: boolean) => void;
  autoEyeStart: string; // HH:mm format, default '20:00'
  setAutoEyeStart: (time: string) => void;
  autoEyeEnd: string;   // HH:mm format, default '07:00'
  setAutoEyeEnd: (time: string) => void;
  // Break Reminder
  breakReminderEnabled: boolean;
  setBreakReminderEnabled: (enabled: boolean) => void;
  showBreakToast: boolean;
  dismissBreakToast: () => void;
  triggerTestBreakToast: () => void;
}

const STORAGE_KEY_THEME = 'acl_theme';
const STORAGE_KEY_AUTO_EYE = 'acl_auto_eye';
const STORAGE_KEY_AUTO_EYE_START = 'acl_auto_eye_start';
const STORAGE_KEY_AUTO_EYE_END = 'acl_auto_eye_end';
const STORAGE_KEY_BREAK_REMINDER = 'acl_break_reminder';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function safeGetStorage<T>(key: string, fallback: T): T {
  try {
    const val = localStorage.getItem(key);
    if (val === null) return fallback;
    return val as unknown as T;
  } catch {
    return fallback;
  }
}

function safeSetStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors (private browsing, quotas)
  }
}

function isCurrentTimeInRange(start: string, end: string): boolean {
  try {
    const now = new Date();
    const current = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (start > end) {
      // Crosses midnight, e.g. 20:00 to 07:00
      return current >= start || current < end;
    }
    return current >= start && current < end;
  } catch {
    return false;
  }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    return safeGetStorage<Theme>(STORAGE_KEY_THEME, 'dark');
  });

  const [autoEyeEnabled, setAutoEyeEnabledState] = useState<boolean>(() => {
    return safeGetStorage<string>(STORAGE_KEY_AUTO_EYE, 'false') === 'true';
  });

  const [autoEyeStart, setAutoEyeStartState] = useState<string>(() => {
    return safeGetStorage<string>(STORAGE_KEY_AUTO_EYE_START, '20:00');
  });

  const [autoEyeEnd, setAutoEyeEndState] = useState<string>(() => {
    return safeGetStorage<string>(STORAGE_KEY_AUTO_EYE_END, '07:00');
  });

  const [breakReminderEnabled, setBreakReminderEnabledState] = useState<boolean>(() => {
    return safeGetStorage<string>(STORAGE_KEY_BREAK_REMINDER, 'false') === 'true';
  });

  const [systemIsDark, setSystemIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [showBreakToast, setShowBreakToast] = useState(false);

  // Monitor OS prefers-color-scheme changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      setSystemIsDark(e.matches);
    };

    if (mql.addEventListener) {
      mql.addEventListener('change', handler);
      return () => mql.removeEventListener('change', handler);
    } else if (mql.addListener) {
      // Legacy browsers
      mql.addListener(handler);
      return () => mql.removeListener(handler);
    }
  }, []);

  // Compute resolved theme
  const resolvedTheme: ResolvedTheme = useMemo(() => {
    // 1. Auto-Eye protection check
    if (autoEyeEnabled && isCurrentTimeInRange(autoEyeStart, autoEyeEnd)) {
      return 'eye';
    }

    // 2. User selection
    if (theme === 'system') {
      return systemIsDark ? 'dark' : 'light';
    }
    return theme;
  }, [theme, systemIsDark, autoEyeEnabled, autoEyeStart, autoEyeEnd]);

  // Apply data-theme to <html>
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-theme', resolvedTheme);
  }, [resolvedTheme]);

  // Mutators with safe storage persistence
  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    safeSetStorage(STORAGE_KEY_THEME, t);
  }, []);

  const setAutoEyeEnabled = useCallback((enabled: boolean) => {
    setAutoEyeEnabledState(enabled);
    safeSetStorage(STORAGE_KEY_AUTO_EYE, String(enabled));
  }, []);

  const setAutoEyeStart = useCallback((time: string) => {
    setAutoEyeStartState(time);
    safeSetStorage(STORAGE_KEY_AUTO_EYE_START, time);
  }, []);

  const setAutoEyeEnd = useCallback((time: string) => {
    setAutoEyeEndState(time);
    safeSetStorage(STORAGE_KEY_AUTO_EYE_END, time);
  }, []);

  const setBreakReminderEnabled = useCallback((enabled: boolean) => {
    setBreakReminderEnabledState(enabled);
    safeSetStorage(STORAGE_KEY_BREAK_REMINDER, String(enabled));
  }, []);

  const dismissBreakToast = useCallback(() => {
    setShowBreakToast(false);
  }, []);

  const triggerTestBreakToast = useCallback(() => {
    setShowBreakToast(true);
  }, []);

  // 30-minute eye break timer interval
  useEffect(() => {
    if (!breakReminderEnabled) {
      setShowBreakToast(false);
      return;
    }

    // 30 minutes in ms = 30 * 60 * 1000 = 1,800,000 ms
    const intervalMs = 30 * 60 * 1000;
    const interval = setInterval(() => {
      setShowBreakToast(true);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [breakReminderEnabled]);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      autoEyeEnabled,
      setAutoEyeEnabled,
      autoEyeStart,
      setAutoEyeStart,
      autoEyeEnd,
      setAutoEyeEnd,
      breakReminderEnabled,
      setBreakReminderEnabled,
      showBreakToast,
      dismissBreakToast,
      triggerTestBreakToast,
    }),
    [
      theme,
      resolvedTheme,
      setTheme,
      autoEyeEnabled,
      setAutoEyeEnabled,
      autoEyeStart,
      setAutoEyeStart,
      autoEyeEnd,
      setAutoEyeEnd,
      breakReminderEnabled,
      setBreakReminderEnabled,
      showBreakToast,
      dismissBreakToast,
      triggerTestBreakToast,
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    // Graceful fallback for isolated component testing or unmounted provider
    return {
      theme: 'dark',
      resolvedTheme: 'dark',
      setTheme: () => {},
      autoEyeEnabled: false,
      setAutoEyeEnabled: () => {},
      autoEyeStart: '20:00',
      setAutoEyeStart: () => {},
      autoEyeEnd: '07:00',
      setAutoEyeEnd: () => {},
      breakReminderEnabled: false,
      setBreakReminderEnabled: () => {},
      showBreakToast: false,
      dismissBreakToast: () => {},
      triggerTestBreakToast: () => {},
    };
  }
  return context;
};
