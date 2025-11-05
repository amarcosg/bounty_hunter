import React from 'react';
import { Plus, Settings as SettingsIcon } from 'lucide-react';
import { Button } from './ui/Button';
import { BountyCard } from './BountyCard';
import { useBountyStore } from '../stores/bountyStore';
import { useNotificationStore } from '../stores/notificationStore';

interface DashboardProps {
  onCreateBounty: () => void;
  onImportFromGitLab: () => void;
  onViewBounty: (id: string) => void;
  onSettings: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onCreateBounty,
  onImportFromGitLab,
  onViewBounty,
  onSettings,
}) => {
  const {
    bounties,
    getMyBounties,
    getAvailableBounties,
    getBountiesInProgress,
    getBountiesInReview,
    getCompletedBounties,
  } = useBountyStore();

  const { getUnreadCount } = useNotificationStore();

  const myBounties = getMyBounties();
  const availableBounties = getAvailableBounties();
  const inProgress = getBountiesInProgress();
  const inReview = getBountiesInReview();
  const completedToday = getCompletedBounties().slice(0, 3);

  const unreadNotifications = getUnreadCount();

  return (
    <div className="p-4 space-y-6 max-h-[600px] overflow-y-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">🐛 BugBounty</h1>
        <button
          onClick={onSettings}
          className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <SettingsIcon className="w-5 h-5 text-gray-600" />
          {unreadNotifications > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {unreadNotifications}
            </span>
          )}
        </button>
      </div>

      <div className="flex gap-2">
        <Button variant="primary" onClick={onCreateBounty} className="flex-1">
          <Plus className="w-4 h-4 mr-1" />
          Crear Nuevo
        </Button>
        <Button variant="secondary" onClick={onImportFromGitLab} className="flex-1">
          🔗 Importar GitLab
        </Button>
      </div>

      {myBounties.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            ═══ Mis Bounties Activos ═══
          </h2>

          {inProgress.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                🟢 En progreso ({inProgress.length})
              </h3>
              <div className="space-y-2">
                {inProgress.map((bounty) => (
                  <BountyCard
                    key={bounty.id}
                    bounty={bounty}
                    onClick={() => onViewBounty(bounty.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {inReview.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                🟡 Esperando revisión ({inReview.length})
              </h3>
              <div className="space-y-2">
                {inReview.map((bounty) => (
                  <BountyCard
                    key={bounty.id}
                    bounty={bounty}
                    onClick={() => onViewBounty(bounty.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {completedToday.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                ✅ Completados hoy ({completedToday.length})
              </h3>
              <div className="text-sm text-gray-600">
                {completedToday.map((b) => (
                  <div key={b.id}>• {b.title}</div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">
          ═══ Bounties Disponibles ═══
        </h2>

        {availableBounties.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No hay bounties disponibles en este momento</p>
            <p className="text-sm mt-2">¡Crea uno nuevo!</p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              {availableBounties.slice(0, 5).map((bounty) => (
                <BountyCard
                  key={bounty.id}
                  bounty={bounty}
                  onClick={() => onViewBounty(bounty.id)}
                />
              ))}
            </div>

            {availableBounties.length > 5 && (
              <Button variant="ghost" className="w-full mt-2">
                Ver todos ({availableBounties.length})
              </Button>
            )}
          </>
        )}
      </section>
    </div>
  );
};
