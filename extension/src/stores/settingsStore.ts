import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Settings } from '../types';

interface SettingsState extends Settings {
  updateProfile: (profile: Partial<Settings['profile']>) => void;
  updateNotifications: (notifications: Partial<Settings['notifications']>) => void;
  updateGitLabIntegration: (gitlab: Partial<Settings['integrations']['gitlab']>) => void;
  updatePreferences: (preferences: Partial<Settings['preferences']>) => void;
}

const defaultSettings: Settings = {
  profile: {
    name: '',
    gitlabUsername: '',
    avatar: undefined,
  },
  notifications: {
    newBounties: true,
    bountyTaken: true,
    solutionSubmitted: true,
    feedbackReceived: true,
    soundEnabled: false,
  },
  integrations: {
    gitlab: {
      token: undefined,
      connected: false,
    },
  },
  preferences: {
    interestedTags: [],
    onlyNotifyMatchingTags: false,
  },
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,

      updateProfile: (profile) => set((state) => ({
        profile: { ...state.profile, ...profile },
      })),

      updateNotifications: (notifications) => set((state) => ({
        notifications: { ...state.notifications, ...notifications },
      })),

      updateGitLabIntegration: (gitlab) => set((state) => ({
        integrations: {
          ...state.integrations,
          gitlab: { ...state.integrations.gitlab, ...gitlab },
        },
      })),

      updatePreferences: (preferences) => set((state) => ({
        preferences: { ...state.preferences, ...preferences },
      })),
    }),
    {
      name: 'settings-storage',
    }
  )
);
