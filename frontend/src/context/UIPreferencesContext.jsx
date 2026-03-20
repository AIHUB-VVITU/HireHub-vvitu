import { createContext, useContext, useState, useEffect } from 'react';

const UIPreferencesContext = createContext();

// Custom hook exported separately
export function useUIPreferences() {
  const context = useContext(UIPreferencesContext);
  if (!context) {
    throw new Error('useUIPreferences must be used within UIPreferencesProvider');
  }
  return context;
}

export const UIPreferencesProvider = ({ children }) => {
  // Density mode (compact, normal, comfortable)
  const [density, setDensity] = useState(() => {
    return localStorage.getItem('ui-density') || 'normal';
  });

  // Animations enabled/disabled
  const [animationsEnabled, setAnimationsEnabled] = useState(() => {
    const saved = localStorage.getItem('animations-enabled');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Onboarding completed
  const [onboardingCompleted, setOnboardingCompleted] = useState(() => {
    const saved = localStorage.getItem('onboarding-completed');
    return saved !== null ? JSON.parse(saved) : false;
  });

  // Persist density preference
  useEffect(() => {
    localStorage.setItem('ui-density', density);
  }, [density]);

  // Persist animations preference
  useEffect(() => {
    localStorage.setItem('animations-enabled', JSON.stringify(animationsEnabled));
  }, [animationsEnabled]);

  // Persist onboarding status
  useEffect(() => {
    localStorage.setItem('onboarding-completed', JSON.stringify(onboardingCompleted));
  }, [onboardingCompleted]);

  const toggleDensity = () => {
    setDensity(prev => {
      if (prev === 'compact') return 'normal';
      if (prev === 'normal') return 'comfortable';
      return 'compact';
    });
  };

  const resetOnboarding = () => {
    setOnboardingCompleted(false);
  };

  const value = {
    density,
    setDensity,
    toggleDensity,
    animationsEnabled,
    setAnimationsEnabled,
    onboardingCompleted,
    setOnboardingCompleted,
    resetOnboarding
  };

  return (
    <UIPreferencesContext.Provider value={value}>
      {children}
    </UIPreferencesContext.Provider>
  );
};
