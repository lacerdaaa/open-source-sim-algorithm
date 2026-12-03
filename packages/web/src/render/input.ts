import type { Point } from '@city-sim/engine';
import { screenToTile } from '../iso/projection';
import { type Camera, pan, screenToWorld, zoomAt } from './camera';

export interface InputHandlers {
  /** Hovered tile changed (or left the canvas). */
  hover(tile: Point | null): void;
  /** Left button drag in progress, from the first tile to the current one. */
  drag(from: Point, to: Point): void;
  /** Left button released after a drag or click. */
  commit(from: Point, to: Point): void;
  /** Whether left-dragging should pan instead of using a tool. */
  leftPans(): boolean;
  camera(camera: Camera): void;
}

export interface InputController {
  detach(): void;
  getCamera(): Camera;
  setCamera(camera: Camera): void;
}

/** Wires mouse input on a canvas: right/middle drag pans, wheel zooms, left drag uses tools. */
export function attachInput(canvas: HTMLCanvasElement, initial: Camera, handlers: InputHandlers): InputController {
  let camera = initial;
  let panning: { x: number; y: number } | null = null;
  let dragStart: Point | null = null;

  const local = (e: MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const tileAt = (e: MouseEvent): Point => {
    const p = local(e);
    const world = screenToWorld(camera, p.x, p.y);
    return screenToTile(world.x, world.y);
  };
  const setCamera = (next: Camera) => {
    camera = next;
    handlers.camera(camera);
  };

  const onDown = (e: PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    if (e.button === 1 || e.button === 2 || (e.button === 0 && handlers.leftPans())) {
      panning = local(e);
      return;
    }
    if (e.button === 0) {
      dragStart = tileAt(e);
      handlers.drag(dragStart, dragStart);
    }
  };
  const onMove = (e: PointerEvent) => {
    if (panning) {
      const p = local(e);
      setCamera(pan(camera, p.x - panning.x, p.y - panning.y));
      panning = p;
      return;
    }
    const tile = tileAt(e);
    handlers.hover(tile);
    if (dragStart) handlers.drag(dragStart, tile);
  };
  const onUp = (e: PointerEvent) => {
    if (panning) {
      panning = null;
      return;
    }
    if (dragStart) {
      handlers.commit(dragStart, tileAt(e));
      dragStart = null;
    }
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const p = local(e);
    setCamera(zoomAt(camera, p.x, p.y, Math.exp(-e.deltaY * 0.0015)));
  };
  const onLeave = () => handlers.hover(null);
  const onContext = (e: Event) => e.preventDefault();

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('contextmenu', onContext);
  const detach = () => {
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointerleave', onLeave);
    canvas.removeEventListener('wheel', onWheel);
    canvas.removeEventListener('contextmenu', onContext);
  };
  return { detach, getCamera: () => camera, setCamera };
}
