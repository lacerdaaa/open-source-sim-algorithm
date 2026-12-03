import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { GameStore } from './game/store';
import './styles.css';

// Created once at module level: React StrictMode would call a useState initializer twice.
const store = new GameStore();
if (import.meta.env.DEV) (window as unknown as { game: GameStore }).game = store;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App store={store} />
  </StrictMode>,
);
