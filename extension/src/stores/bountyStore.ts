import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Bounty, User } from '../types';

interface BountyState {
  bounties: Bounty[];
  currentUser: User | null;
  selectedBounty: Bounty | null;

  // Actions
  setBounties: (bounties: Bounty[]) => void;
  addBounty: (bounty: Bounty) => void;
  updateBounty: (id: string, updates: Partial<Bounty>) => void;
  removeBounty: (id: string) => void;
  setCurrentUser: (user: User | null) => void;
  setSelectedBounty: (bounty: Bounty | null) => void;

  // Computed getters
  getMyBounties: () => Bounty[];
  getAvailableBounties: () => Bounty[];
  getBountiesInProgress: () => Bounty[];
  getBountiesInReview: () => Bounty[];
  getCompletedBounties: () => Bounty[];
  getMyAssignedBounties: () => Bounty[];
}

export const useBountyStore = create<BountyState>()(
  persist(
    (set, get) => ({
      bounties: [],
      currentUser: null,
      selectedBounty: null,

      setBounties: (bounties) => set({ bounties }),

      addBounty: (bounty) => set((state) => ({
        bounties: [bounty, ...state.bounties],
      })),

      updateBounty: (id, updates) => set((state) => ({
        bounties: state.bounties.map((b) =>
          b.id === id ? { ...b, ...updates } : b
        ),
      })),

      removeBounty: (id) => set((state) => ({
        bounties: state.bounties.filter((b) => b.id !== id),
      })),

      setCurrentUser: (user) => set({ currentUser: user }),

      setSelectedBounty: (bounty) => set({ selectedBounty: bounty }),

      getMyBounties: () => {
        const state = get();
        if (!state.currentUser) return [];
        return state.bounties.filter(
          (b) => b.createdBy.id === state.currentUser!.id
        );
      },

      getAvailableBounties: () => {
        const state = get();
        return state.bounties.filter((b) => b.status === 'available');
      },

      getBountiesInProgress: () => {
        const state = get();
        return state.bounties.filter(
          (b) => b.status === 'assigned' || b.status === 'paused'
        );
      },

      getBountiesInReview: () => {
        const state = get();
        return state.bounties.filter((b) => b.status === 'reviewing');
      },

      getCompletedBounties: () => {
        const state = get();
        return state.bounties.filter((b) => b.status === 'completed');
      },

      getMyAssignedBounties: () => {
        const state = get();
        if (!state.currentUser) return [];
        return state.bounties.filter(
          (b) => b.assignedTo?.id === state.currentUser!.id
        );
      },
    }),
    {
      name: 'bounty-storage',
      partialize: (state) => ({
        bounties: state.bounties,
        currentUser: state.currentUser,
      }),
    }
  )
);
