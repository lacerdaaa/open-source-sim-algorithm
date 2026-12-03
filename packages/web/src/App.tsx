import { useState } from 'react';
import { MapView } from './components/MapView';
import { GameStore } from './game/store';
import { GameContext } from './game/useGame';

export function App() {
  const [store] = useState(() => {
    const created = new GameStore();
    if (import.meta.env.DEV) (window as unknown as { game: GameStore }).game = created;
    return created;
  });
  return (
    <GameContext.Provider value={store}>
      <MapView />
    </GameContext.Provider>
  );
}
