import { describe, expect, it, vi } from 'vitest';
import { GameStore } from '../src/game/store';

describe('GameStore', () => {
  it('notifies subscribers and replaces state immutably', () => {
    const store = new GameStore(1);
    const listener = vi.fn();
    store.subscribe(listener);
    const before = store.getState();
    store.setTool('R');
    expect(listener).toHaveBeenCalledOnce();
    expect(store.getState()).not.toBe(before);
    expect(store.getState().tool).toBe('R');
  });

  it('applies tools and reports failures as toasts', () => {
    const store = new GameStore(1);
    store.useTool([{ x: 0, y: 0 }]);
    expect(store.getState().toast?.text).toBe("You don't own that land yet");
  });

  it('advances months and keeps events until dismissed', () => {
    const store = new GameStore(1);
    store.advance(3);
    expect(store.getState().city.month).toBe(3);
    store.dismissEvents();
    expect(store.getState().events).toEqual([]);
  });

  it('updates taxes through the engine', () => {
    const store = new GameStore(1);
    store.setTaxes({ R: 0.1 });
    expect(store.getState().city.taxes.R).toBe(0.1);
  });

  it('requests camera centering on demand and on a new game', () => {
    const store = new GameStore(1);
    store.centerCamera();
    store.newGame(2);
    expect(store.getState().centerRequest).toBe(2);
  });
});
