import React, { useEffect, useRef } from 'react';
import { GameLocale } from '../i18n/locale';

const FOCUSABLE_SELECTOR = [
  'button:not([disabled]):not([data-kbd-skip="true"])',
  'a[href]:not([data-kbd-skip="true"])',
  'input[type="range"]:not([disabled])',
].join(',');

export interface UseScreenKeyboardOptions {
  /** Optional container ref; falls back to document */
  containerRef?: React.RefObject<HTMLElement | null>;
  /** Called on Escape (back / close modal) */
  onBack?: () => void;
  /** Called on Space/Enter when no explicit button is focused */
  onPrimary?: () => void;
  /** Set false to disable temporarily (e.g. while a nested modal is open) */
  enabled?: boolean;
  /** Debounce window in ms after screen mount/enable to prevent Space bleed-through */
  debounceMs?: number;
}

function isEditableElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = (el as HTMLInputElement).type;
    return type !== 'range' && type !== 'button' && type !== 'submit' && type !== 'checkbox';
  }
  return (el as HTMLElement).isContentEditable;
}

function getVisibleFocusable(root: HTMLElement | Document): HTMLElement[] {
  const nodes = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return nodes.filter((el) => {
    if (el.offsetParent === null) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

/**
 * Enables full mouse-free PC keyboard control on menu/modal screens:
 * - Arrows / WASD move focus between visible interactive buttons & sliders
 * - Space / Enter confirms the focused button (or falls back to onPrimary)
 * - Esc triggers onBack
 * Includes a mount debounce so pressing Space to leave one screen never double-triggers the next.
 */
export function useScreenKeyboard({
  containerRef,
  onBack,
  onPrimary,
  enabled = true,
  debounceMs = 280,
}: UseScreenKeyboardOptions): void {
  const activeUntilRef = useRef(0);
  const onBackRef = useRef(onBack);
  const onPrimaryRef = useRef(onPrimary);

  useEffect(() => {
    onBackRef.current = onBack;
    onPrimaryRef.current = onPrimary;
  }, [onBack, onPrimary]);

  useEffect(() => {
    if (!enabled) return;
    activeUntilRef.current = performance.now() + debounceMs;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key;
      const lower = key.toLowerCase();
      const target = document.activeElement;
      const typing = isEditableElement(target);

      // Escape always leaves text inputs / goes back
      if (key === 'Escape') {
        if (e.repeat) return;
        if (performance.now() < activeUntilRef.current) {
          e.preventDefault();
          return;
        }
        if (onBackRef.current) {
          e.preventDefault();
          onBackRef.current();
        }
        return;
      }

      // Allow normal typing inside text inputs (Enter still submits forms natively)
      if (typing) return;

      const root: HTMLElement | Document = containerRef?.current ?? document;
      const items = getVisibleFocusable(root);

      const moveFocus = (delta: number) => {
        if (items.length === 0) return;
        const idx = items.indexOf(target as HTMLElement);
        const nextIdx =
          idx === -1
            ? delta > 0
              ? 0
              : items.length - 1
            : (idx + delta + items.length) % items.length;
        const nextEl = items[nextIdx];
        nextEl.focus({ preventScroll: false });
        nextEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      };

      // Handle left/right on range sliders gracefully
      if (target instanceof HTMLInputElement && target.type === 'range') {
        if (key === 'ArrowLeft' || lower === 'a' || key === 'ArrowRight' || lower === 'd') {
          const step = Number(target.step || '0.05');
          const dir = key === 'ArrowRight' || lower === 'd' ? 1 : -1;
          const next = Math.max(
            Number(target.min || '0'),
            Math.min(Number(target.max || '1'), Number(target.value) + dir * step)
          );
          const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
          nativeSetter?.call(target, String(Number(next.toFixed(2))));
          target.dispatchEvent(new Event('input', { bubbles: true }));
          target.dispatchEvent(new Event('change', { bubbles: true }));
          e.preventDefault();
          return;
        }
      }

      if (key === 'ArrowDown' || key === 'ArrowRight' || lower === 's' || lower === 'd') {
        e.preventDefault();
        moveFocus(1);
        return;
      }
      if (key === 'ArrowUp' || key === 'ArrowLeft' || lower === 'w' || lower === 'a') {
        e.preventDefault();
        moveFocus(-1);
        return;
      }

      if (key === ' ' || key === 'Enter') {
        if (e.repeat) {
          e.preventDefault();
          return;
        }
        if (performance.now() < activeUntilRef.current) {
          e.preventDefault();
          return;
        }
        // Let native focused button handle Enter/Space directly, or trigger click on Space safely
        if (target instanceof HTMLButtonElement && items.includes(target)) {
          e.preventDefault();
          target.click();
          return;
        }
        if (onPrimaryRef.current) {
          e.preventDefault();
          onPrimaryRef.current();
          return;
        }
        const firstBtn = items.find((el) => el.tagName === 'BUTTON');
        if (firstBtn) {
          e.preventDefault();
          firstBtn.click();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [containerRef, enabled, debounceMs]);
}

export const KeyboardHintBadge: React.FC<{
  className?: string;
  showEsc?: boolean;
  label?: string;
}> = ({ className = '', showEsc = true, label }) => {
  const text =
    label ??
    GameLocale.tr(
      showEsc ? 'Mezerník = pokračovat · Šipky = výběr · Esc = zpět' : 'Mezerník = pokračovat · Šipky / WASD = výběr',
      showEsc ? 'Space = continue · Arrows = select · Esc = back' : 'Space = continue · Arrows / WASD = select'
    );
  return React.createElement(
    'span',
    {
      className: `hidden md:inline-flex items-center gap-1.5 rounded-xl border border-[#00E5FF]/35 bg-[#071322]/85 px-3 py-1 font-body font-semibold text-[#CBE8FF] whitespace-nowrap ${className}`,
      style: { fontSize: 'clamp(0.76rem, 1.05vw, 0.92rem)' },
    },
    React.createElement(
      'kbd',
      {
        className:
          'rounded-md border border-[#00E5FF]/55 bg-[#112A42] px-1.5 py-0.5 font-mono text-[0.82em] font-bold text-[#7CEEFF]',
      },
      'Space'
    ),
    React.createElement('span', null, text)
  );
};
