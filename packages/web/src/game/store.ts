import {
  advance,
  type Budget,
  type CityState,
  createCity,
  type Point,
  setBudget,
  setTaxes,
  type SimEvent,
  type Taxes,
} from '@city-sim/engine';
import { applyTool, type Tool } from './tools';

export type Overlay = 'none' | 'pollution' | 'landValue' | 'access';

export interface Toast {
  id: number;
  text: string;
}

export interface GameState {
  city: CityState;
  tool: Tool;
  overlay: Overlay;
  /** Events from the last advance, shown to the player until dismissed. */
  events: SimEvent[];
  toast: Toast | null;
  /** Bumped whenever the camera should jump back to the city. */
  centerRequest: number;
}

type Listener = () => void;

const FAILURE_TEXT: Record<string, string> = {
  'not-owned': "You don't own that land yet",
  'insufficient-funds': 'Not enough money',
  'no-permit': 'Reach the next population goal to buy more land',
  'not-adjacent': 'You can only buy land next to your city',
  'already-owned': 'You already own that land',
  'highway-entry': "The highway entry can't be removed",
  'game-over': 'The game is over',
  'out-of-bounds': "That's outside the map",
};

export class GameStore {
  private state: GameState;
  private listeners = new Set<Listener>();
  private toastId = 0;

  constructor(seed = Date.now() % 100_000) {
    this.state = { city: createCity(seed), tool: 'road', overlay: 'none', events: [], toast: null, centerRequest: 0 };
  }

  getState = (): GameState => this.state;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private set(patch: Partial<GameState>): void {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }

  private toast(text: string): Toast {
    return { id: ++this.toastId, text };
  }

  setTool(tool: Tool): void {
    this.set({ tool });
  }

  setOverlay(overlay: Overlay): void {
    this.set({ overlay });
  }

  useTool(tiles: Point[]): void {
    const outcome = applyTool(this.state.city, this.state.tool, tiles);
    const patch: Partial<GameState> = { city: outcome.city };
    if (outcome.failure) patch.toast = this.toast(FAILURE_TEXT[outcome.failure] ?? outcome.failure);
    this.set(patch);
  }

  advance(months: number): void {
    const result = advance(this.state.city, months);
    this.set({ city: result.state, events: result.events });
  }

  setTaxes(taxes: Partial<Taxes>): void {
    const result = setTaxes(this.state.city, taxes);
    if (result.ok) this.set({ city: result.state });
  }

  setBudget(budget: Partial<Budget>): void {
    const result = setBudget(this.state.city, budget);
    if (result.ok) this.set({ city: result.state });
  }

  centerCamera(): void {
    this.set({ centerRequest: this.state.centerRequest + 1 });
  }

  dismissEvents(): void {
    this.set({ events: [] });
  }

  newGame(seed = Date.now() % 100_000): void {
    this.set({ city: createCity(seed), events: [], toast: null, centerRequest: this.state.centerRequest + 1 });
  }
}
