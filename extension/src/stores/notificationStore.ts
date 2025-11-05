import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Notification } from '../types';

interface NotificationState {
  notifications: Notification[];

  // Actions
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;

  // Computed
  getUnreadCount: () => number;
  getUnreadNotifications: () => Notification[];
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],

      addNotification: (notification) => set((state) => ({
        notifications: [notification, ...state.notifications],
      })),

      markAsRead: (id) => set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
      })),

      markAllAsRead: () => set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      })),

      removeNotification: (id) => set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
      })),

      clearAll: () => set({ notifications: [] }),

      getUnreadCount: () => {
        const state = get();
        return state.notifications.filter((n) => !n.read).length;
      },

      getUnreadNotifications: () => {
        const state = get();
        return state.notifications.filter((n) => !n.read);
      },
    }),
    {
      name: 'notification-storage',
    }
  )
);
