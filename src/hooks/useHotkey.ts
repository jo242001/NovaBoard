import { useEffect, useRef } from 'react';
import { isEditableTarget } from '@/utils/platform';

interface HotkeyOptions {
  enabled?: boolean;
}

/**
 * Registers a global keyboard shortcut.
 * - `'mod+k'` fires on ⌘K / Ctrl+K (even while typing).
 * - `'c'` fires on a bare key press and is ignored while typing in a field.
 */
export const useHotkey = (
  combo: string,
  handler: (event: KeyboardEvent) => void,
  { enabled = true }: HotkeyOptions = {},
) => {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    if (!enabled) return;
    const parts = combo.toLowerCase().split('+');
    const key = parts[parts.length - 1];
    const needsMod = parts.includes('mod');

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== key) return;
      const hasMod = event.metaKey || event.ctrlKey;
      if (needsMod !== hasMod) return;
      if (!needsMod && (event.altKey || event.shiftKey || isEditableTarget(event.target))) return;
      handlerRef.current(event);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [combo, enabled]);
};
