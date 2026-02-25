"use client";

import { useDispatch, useSelector } from "react-redux";
import { useCallback, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { RootState } from "../../../lib/store/store";
import { openAgentWindowOnMobile, closeAgentWindowOnMobile } from "../../../lib/store/slice/dashboardUISlice";

const DEFAULT_BOTTOM = 88;
const DEFAULT_RIGHT = 16;
const BUTTON_SIZE = 36;
const MARGIN = 12;
const DRAG_THRESHOLD = 6;

function clampRight(v: number) {
  if (typeof window === "undefined") return v;
  return Math.max(MARGIN, Math.min(window.innerWidth - BUTTON_SIZE - MARGIN, v));
}
function clampBottom(v: number) {
  if (typeof window === "undefined") return v;
  return Math.max(MARGIN, Math.min(window.innerHeight - BUTTON_SIZE - MARGIN, v));
}

export function FloatingAgentButton() {
  const dispatch = useDispatch();
  const isAgentOpen = useSelector(
    (state: RootState) => state.dashboardUI.isAgentWindowOpenOnMobile,
  );

  const [position, setPosition] = useState({ bottom: DEFAULT_BOTTOM, right: DEFAULT_RIGHT });
  const dragStart = useRef<{ x: number; y: number; right: number; bottom: number } | null>(null);
  const didDrag = useRef(false);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    dragStart.current = { x: e.clientX, y: e.clientY, right: position.right, bottom: position.bottom };
    didDrag.current = false;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, [position.right, position.bottom]);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (dragStart.current === null) return;
      const dx = e.clientX - dragStart.current.x;
      const dy = dragStart.current.y - e.clientY; // bottom increases when pointer moves up
      if (!didDrag.current && (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD)) {
        didDrag.current = true;
      }
      if (didDrag.current) {
        setPosition({
          right: clampRight(dragStart.current.right - dx),
          bottom: clampBottom(dragStart.current.bottom + dy),
        });
      }
    },
    [],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      if (dragStart.current !== null && !didDrag.current) {
        if (isAgentOpen) {
          dispatch(closeAgentWindowOnMobile());
        } else {
          dispatch(openAgentWindowOnMobile());
        }
      }
      dragStart.current = null;
    },
    [dispatch, isAgentOpen],
  );

  return (
    <button
      type="button"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="fixed z-[60] flex items-center justify-center rounded-full shadow-lg touch-none select-none active:opacity-90 md:hidden bg-cyan-500 hover:bg-cyan-400 text-white"
      style={{
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
        right: position.right,
        bottom: position.bottom,
      }}
      aria-label={isAgentOpen ? "Close AI agent" : "Open AI agent"}
    >
      <Sparkles className="h-3.5 w-3.5 text-white pointer-events-none" strokeWidth={2} />
    </button>
  );
}
