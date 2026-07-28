import React, { useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { TitleScreen } from './components/title/TitleScreen';
import { HubLayout } from './components/hub/HubLayout';
import { CampView } from './components/hub/CampView';
import { RecruitView } from './components/hub/RecruitView';
import { InventoryView } from './components/hub/InventoryView';
import { CookingView } from './components/hub/CookingView';
import { ForgeView } from './components/hub/ForgeView';
import { RefineView } from './components/hub/RefineView';
import { TowerMapView } from './components/hub/TowerMapView';
import { BattleScreen } from './components/battle/BattleScreen';
import { EquipModal } from './components/modals/EquipModal';
import { OfflineProgressModal } from './components/modals/OfflineProgressModal';

const GameContent: React.FC = () => {
  const { screen, offlineRewardSummary, closeOfflineSummary } = useGame();
  const [equipModal, setEquipModal] = useState<{
    heroId: number;
    slotType: number;
  } | null>(null);

  const handleOpenEquipModal = (heroId: number, slotType: number) => {
    setEquipModal({ heroId, slotType });
  };

  const handleCloseEquipModal = () => {
    setEquipModal(null);
  };

  return (
    <>
      {/* Title & Saves Screen */}
      {(screen === 'title' || screen === 'load' || screen === 'delete') && <TitleScreen />}

      {/* Hub Layout & Sub-views */}
      {screen === 'hub' && (
        <HubLayout>
          <CampView onOpenEquipModal={handleOpenEquipModal} />
          <RecruitView />
          <InventoryView />
          <CookingView />
          <ForgeView />
          <RefineView />
          <TowerMapView />
        </HubLayout>
      )}

      {/* Battle Screen */}
      {screen === 'battle' && <BattleScreen />}

      {/* Equipment Selection Modal */}
      {equipModal && (
        <EquipModal
          heroId={equipModal.heroId}
          slotType={equipModal.slotType}
          onClose={handleCloseEquipModal}
        />
      )}

      {/* Offline Progress Reward Summary Modal */}
      {offlineRewardSummary && (
        <OfflineProgressModal
          summary={offlineRewardSummary}
          onClose={closeOfflineSummary}
        />
      )}
    </>
  );
};

export default function App() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}
