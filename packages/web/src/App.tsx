import { MapView } from './components/MapView';
import type { GameStore } from './game/store';
import { GameContext } from './game/useGame';
import { Toolbar } from './ui/Toolbar';
import { TopBar } from './ui/TopBar';

export function App({ store }: { store: GameStore }) {
  return (
    <GameContext.Provider value={store}>
      <MapView />
      <TopBar />
      <Toolbar />
    </GameContext.Provider>
  );
}
