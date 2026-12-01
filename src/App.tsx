import React from 'react';
import { ArmoryModal } from './components/ArmoryModal';
import { BattleArena } from './components/BattleArena';
import { MainMenuAuth } from './components/MainMenuAuth';
import { MissionModal } from './components/MissionModal';
import { NavigationHUD } from './components/NavigationHUD';
import { OverworldCanvas } from './components/OverworldCanvas';
import { GameProvider, useGame } from './context/GameContext';

const SyntaxiaGameShell: React.FC = () => {
  const { player } = useGame();

  if (!player) {
    return <MainMenuAuth />;
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0c3757]">
      <NavigationHUD />
      <OverworldCanvas />
      <MissionModal />
      <BattleArena />
      <ArmoryModal />
    </div>
  );
};

export function App() {
  return (
    <GameProvider>
      <SyntaxiaGameShell />
    </GameProvider>
  );
}

export default App;
