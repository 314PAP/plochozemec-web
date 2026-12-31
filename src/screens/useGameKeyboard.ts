import { useEffect } from 'react';
import { GameEngine } from '../game/engine/GameEngine';

export function useGameKeyboard(engineRef: React.MutableRefObject<GameEngine | null>): void {
  useEffect(() => {
    const pressed = new Set<string>();
    const syncMove = () => {
      const left = pressed.has('ArrowLeft') || pressed.has('KeyA');
      const right = pressed.has('ArrowRight') || pressed.has('KeyD');
      engineRef.current?.dispatchMove(left && !right ? -1 : right && !left ? 1 : 0);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      pressed.add(e.code);
      if (
        e.code === 'ArrowLeft' ||
        e.code === 'KeyA' ||
        e.code === 'ArrowRight' ||
        e.code === 'KeyD'
      ) {
        syncMove();
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        engineRef.current?.dispatchJump(true);
      } else if (e.code === 'KeyF' || e.code === 'Enter' || e.code === 'KeyX' || e.code === 'KeyJ') {
        engineRef.current?.dispatchSlap();
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        engineRef.current?.togglePause();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      pressed.delete(e.code);
      if (
        e.code === 'ArrowLeft' ||
        e.code === 'KeyA' ||
        e.code === 'ArrowRight' ||
        e.code === 'KeyD'
      ) {
        syncMove();
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        engineRef.current?.dispatchJump(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [engineRef]);
}
