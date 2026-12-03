import { useState } from 'react';
import { MapView } from './components/MapView';
import { GameStore } from './game/store';
import { GameContext } from './game/useGame';

export function App() {
  const [store] = useState(() => new GameStore());
  return (
    <GameContext.Provider value={store}>
      <MapView />
    </GameContext.Provider>
  );
}
