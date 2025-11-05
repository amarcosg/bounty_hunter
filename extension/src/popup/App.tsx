import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Dashboard } from '../components/Dashboard';
import { CreateBountyForm } from '../components/CreateBountyForm';
import { ImportGitLabForm } from '../components/ImportGitLabForm';
import { BountyDetail } from '../components/BountyDetail';
import { useBountyStore } from '../stores/bountyStore';
import { bountyApi } from '../api/client';
import type { CreateBountyForm as CreateFormData } from '../types';

const queryClient = new QueryClient();

type View =
  | 'dashboard'
  | 'create-bounty'
  | 'import-gitlab'
  | 'bounty-detail'
  | 'settings';

function AppContent() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedBountyId, setSelectedBountyId] = useState<string | null>(null);

  const { bounties, addBounty, updateBounty, currentUser, setCurrentUser } =
    useBountyStore();

  useEffect(() => {
    // Initialize current user (in a real app, this would come from auth)
    if (!currentUser) {
      setCurrentUser({
        id: '1',
        name: 'Usuario Demo',
        gitlabUsername: 'demo.user',
        email: 'demo@example.com',
      });
    }

    // Load bounties from API
    loadBounties();
  }, []);

  const loadBounties = async () => {
    try {
      const data = await bountyApi.getAll();
      // In a real app, would update store with data
    } catch (error) {
      console.error('Error loading bounties:', error);
    }
  };

  const handleCreateBounty = async (data: CreateFormData) => {
    try {
      const newBounty = await bountyApi.create(data);
      addBounty(newBounty);
      setCurrentView('dashboard');
    } catch (error) {
      console.error('Error creating bounty:', error);
    }
  };

  const handleImportFromGitLab = async (data: any) => {
    try {
      const newBounty = await bountyApi.create(data);
      addBounty(newBounty);
      setCurrentView('dashboard');
    } catch (error) {
      console.error('Error importing bounty:', error);
    }
  };

  const handleViewBounty = (id: string) => {
    setSelectedBountyId(id);
    setCurrentView('bounty-detail');
  };

  const handleTakeBounty = async (data: any) => {
    if (!selectedBountyId || !currentUser) return;

    try {
      const updatedBounty = await bountyApi.take(selectedBountyId, data);
      updateBounty(selectedBountyId, updatedBounty);
      setCurrentView('dashboard');
    } catch (error) {
      console.error('Error taking bounty:', error);
    }
  };

  const handleAbandonBounty = async () => {
    if (!selectedBountyId) return;

    try {
      const updatedBounty = await bountyApi.abandon(selectedBountyId);
      updateBounty(selectedBountyId, updatedBounty);
      setCurrentView('dashboard');
    } catch (error) {
      console.error('Error abandoning bounty:', error);
    }
  };

  const selectedBounty = bounties.find((b) => b.id === selectedBountyId);

  return (
    <div className="w-[420px] min-h-[500px] bg-white">
      {currentView === 'dashboard' && (
        <Dashboard
          onCreateBounty={() => setCurrentView('create-bounty')}
          onImportFromGitLab={() => setCurrentView('import-gitlab')}
          onViewBounty={handleViewBounty}
          onSettings={() => setCurrentView('settings')}
        />
      )}

      {currentView === 'create-bounty' && (
        <div className="p-4">
          <CreateBountyForm
            onSubmit={handleCreateBounty}
            onCancel={() => setCurrentView('dashboard')}
          />
        </div>
      )}

      {currentView === 'import-gitlab' && (
        <div className="p-4">
          <ImportGitLabForm
            onSubmit={handleImportFromGitLab}
            onCancel={() => setCurrentView('dashboard')}
          />
        </div>
      )}

      {currentView === 'bounty-detail' && selectedBounty && (
        <BountyDetail
          bounty={selectedBounty}
          onBack={() => setCurrentView('dashboard')}
          onTake={handleTakeBounty}
          onAbandon={handleAbandonBounty}
          canTake={selectedBounty.createdBy.id !== currentUser?.id}
        />
      )}

      {currentView === 'settings' && (
        <div className="p-4">
          <h2 className="text-xl font-bold mb-4">⚙️ Configuración</h2>
          <p className="text-gray-600">Settings coming soon...</p>
          <button
            onClick={() => setCurrentView('dashboard')}
            className="mt-4 text-blue-600 hover:text-blue-700"
          >
            ← Volver
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
