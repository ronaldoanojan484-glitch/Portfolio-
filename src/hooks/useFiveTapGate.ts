import { useCallback, useRef } from 'react';
import type React from 'react';

/**
 * Secret 5-Tap Logo Activation Gate:
 * - Requires 5 interactions within 3000ms sliding window.
 * - Uses onPointerDown exclusively so mobile touch + synthetic click never double-count.
 * - Normal single-tap scrolls/navigates cleanly without accidental triggers.
 * - Displays zero visible instructions, tooltips, or hints.
 */
export function useFiveTapGate(onActivate: () => void, onSingleTap?: () => void) {
  const timestampsRef = useRef<number[]>([]);
  const singleTapTimerRef = useRef<number | null>(null);
  const lastPointerStampRef = useRef<number>(0);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      // Ignore right-click or non-primary mouse buttons
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      const now = Date.now();
      // Guard ultra-fast synthetic duplicate pointer events (<35ms)
      if (now - lastPointerStampRef.current < 35) return;
      lastPointerStampRef.current = now;

      if (singleTapTimerRef.current) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }

      // Sliding 3000ms window
      const recent = timestampsRef.current.filter((ts) => now - ts <= 3000);
      recent.push(now);
      timestampsRef.current = recent;

      if (recent.length >= 5) {
        timestampsRef.current = [];
        onActivate();
        return;
      }

      if (recent.length === 1 && onSingleTap) {
        singleTapTimerRef.current = window.setTimeout(() => {
          if (timestampsRef.current.length === 1) {
            onSingleTap();
          }
        }, 320);
      }
    },
    [onActivate, onSingleTap]
  );

  return { handlePointerDown };
}
