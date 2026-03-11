import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { useSwitchEnvironmentMutation, configApi } from '../store/api/configApi';
import { useFetchProfileDetailsQuery, profileApi } from '../store/api/profileApi';
import { statsApi } from '../store/api/statsApi';
import { transactionsApi } from '../store/api/transactionsApi';
import { customersApi } from '../store/api/customersApi';
import { authApi } from '../store/api/authApi';

export type AppMode = 'Test' | 'Live';

interface ModeContextType {
  // State
  mode: AppMode;
  isLive: boolean;
  isTest: boolean;

  // Actions
  toggleMode: () => Promise<void>;
  setMode: (mode: AppMode) => void;
  setTestMode: () => Promise<void>;
  setLiveMode: () => Promise<void>;
  isSwitching: boolean;

  // Metadata
  modeConfig: {
    label: string;
    color: string;
    backgroundColor: string;
    description: string;
  };
}

interface ModeProviderProps {
  children: ReactNode;
  defaultMode?: AppMode;
  persistKey?: string;
}

const ModeContext = createContext<ModeContextType | undefined>(undefined);

// Mode configuration for consistent styling across the app
const MODE_CONFIG = {
  Test: {
    label: 'Test Mode',
    color: '#7C847C',
    backgroundColor: '#f8f9fa',
    description: 'Testing environment with mock data'
  },
  Live: {
    label: 'Live Mode',
    color: '#02D64F',
    backgroundColor: '#f0f9f0',
    description: 'Live environment with real data'
  }
};

export const ModeProvider: React.FC<ModeProviderProps> = ({
  children,
  defaultMode = 'Test',
  persistKey = 'appMode'
}) => {
  const dispatch = useDispatch();
  const [mode, setModeState] = useState<AppMode>(() => {
    // 1. First, check if there's a currentEnvironment from the authenticated user
    try {
      const userStr = sessionStorage.getItem("user");
      if (userStr) {
        const userData = JSON.parse(userStr);
        const env = userData?.data?.currentEnvironment || userData?.currentEnvironment;
        if (env) {
          return env === 'Test' || env === 'TEST' ? 'Test' : 'Live';
        }
      }
    } catch (error) {
      console.warn('Failed to parse user session for environment mode:', error);
    }

    // 2. Fallback to localStorage generic mode
    try {
      const saved = localStorage.getItem(persistKey);
      if (saved === 'Test' || saved === 'Live') {
        return saved as AppMode;
      }
    } catch (error) {
      console.warn('Failed to read mode from localStorage:', error);
    }
    return defaultMode;
  });

  const [switchEnv, { isLoading: isSwitching }] = useSwitchEnvironmentMutation();
  const hasUser = !!sessionStorage.getItem("user");
  const { data: profile } = useFetchProfileDetailsQuery(undefined, {
    skip: !hasUser
  });

  useEffect(() => {
    const env = profile?.data?.currentEnvironment;
    if (env) {
      const apiMode = env.toUpperCase() === 'TEST' ? 'Test' : 'Live';
      if (apiMode !== mode) {
        setModeState(apiMode);
      }
    }
  }, [profile, mode]);

  const handleEnvSwitch = async (newMode: AppMode) => {
    try {
      const response = await switchEnv({ envType: newMode }).unwrap();

      // Check for application-level errors returned with HTTP 200 (e.g., code 96)
      if (response.statusCode === "96" || (response.statusCode !== "00" && response.statusCode !== undefined)) {
        toast.error(response.statusMessage || `Failed to switch to ${newMode} mode`);
        return;
      }

      // Update local state
      setModeState(newMode);

      // Update session storage
      const userStr = sessionStorage.getItem("user");
      if (userStr) {
        const userData = JSON.parse(userStr);
        if (userData.data) {
          userData.data.currentEnvironment = newMode;
        } else {
          userData.currentEnvironment = newMode;
        }
        sessionStorage.setItem("user", JSON.stringify(userData));
      }

      toast.success(`Successfully switched to ${newMode} mode`, {
        style: {
          backgroundColor: newMode === 'Live' ? '#00A854' : '#7C847C',
          color: '#ffffff',
          borderRadius: '8px',
          border: 'none'
        }
      });

      // Dispatch custom event for consistency
      window.dispatchEvent(new CustomEvent('environmentSwitched', {
        detail: { mode: newMode }
      }));

      // Reset all API states to force re-fetch for new environment
      dispatch(authApi.util.resetApiState());
      dispatch(statsApi.util.resetApiState());
      dispatch(transactionsApi.util.resetApiState());
      dispatch(customersApi.util.resetApiState());
      dispatch(profileApi.util.resetApiState());
      dispatch(configApi.util.resetApiState());

    } catch (error: any) {
      toast.error(error.data?.statusMessage || `Failed to switch to ${newMode} mode`);
      throw error;
    }
  };

  // Mode setters
  const setMode = (newMode: AppMode) => {
    setModeState(newMode);
  };

  const toggleMode = async () => {
    const nextMode = mode === 'Live' ? 'Test' : 'Live';
    await handleEnvSwitch(nextMode);
  };

  const setTestMode = async () => {
    await handleEnvSwitch('Test');
  };

  const setLiveMode = async () => {
    await handleEnvSwitch('Live');
  };

  // Derived state
  const isLive = mode === 'Live';
  const isTest = mode === 'Test';
  const modeConfig = MODE_CONFIG[mode];

  // Effects
  useEffect(() => {
    // Persist to localStorage
    try {
      localStorage.setItem(persistKey, mode);
    } catch (error) {
      console.warn('Failed to save mode to localStorage:', error);
    }

    // Broadcast to other tabs/windows
    const broadcastMode = () => {
      try {
        localStorage.setItem(`${persistKey}_broadcast`, `${mode}:${Date.now()}`);
      } catch (error) {
        console.warn('Failed to broadcast mode change:', error);
      }
    };

    // Dispatch custom event for non-React parts
    window.dispatchEvent(new CustomEvent('appModeChanged', {
      detail: {
        mode,
        isLive,
        isTest,
        config: modeConfig
      }
    }));

    broadcastMode();
  }, [mode, isLive, isTest, modeConfig, persistKey]);

  // Listen for mode changes from other tabs
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === `${persistKey}_broadcast` && event.newValue) {
        const [newMode] = event.newValue.split(':');
        if (newMode === 'Test' || newMode === 'Live') {
          setModeState(newMode as AppMode);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [persistKey]);

  const value: ModeContextType = {
    // State
    mode,
    isLive,
    isTest,

    // Actions
    toggleMode,
    setMode,
    setTestMode,
    setLiveMode,
    isSwitching,

    // Metadata
    modeConfig
  };

  return (
    <ModeContext.Provider value={value}>
      {children}
    </ModeContext.Provider>
  );
};

export const useMode = (): ModeContextType => {
  const context = useContext(ModeContext);
  if (context === undefined) {
    throw new Error('useMode must be used within a ModeProvider');
  }
  return context;
};

// Convenience hooks for specific use cases
export const useModeToggle = () => {
  const { toggleMode, mode } = useMode();
  return { toggleMode, currentMode: mode };
};

export const useModeConfig = () => {
  const { modeConfig, isLive, isTest } = useMode();
  return { modeConfig, isLive, isTest };
};

export const useLiveMode = () => {
  const { isLive, setLiveMode } = useMode();
  return { isLive, setLiveMode };
};

export const useTestMode = () => {
  const { isTest, setTestMode } = useMode();
  return { isTest, setTestMode };
};