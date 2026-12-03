import { createContext, useContext, useSyncExternalStore } from 'react';
import type { GameState, GameStore } from './store';

export const GameContext = createContext<GameStore | null>(null);

export function useStore(): GameStore {
  const store = useContext(GameContext);
  if (!store) throw new Error('GameContext is missing');
  return store;
}

/** Subscribes to a slice of the game state. */
export function useGame<T>(select: (state: GameState) => T): T {
  const store = useStore();
  return useSyncExternalStore(store.subscribe, () => select(store.getState()));
}
