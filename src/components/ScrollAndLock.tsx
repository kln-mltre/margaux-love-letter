"use client";

import { useEffect } from "react";

interface Props {
  pixels: number; // Exact scroll offset in pixels from the top of the page
}

/**
 * Headless component that snaps the page to a fixed scroll position on mount
 * and blocks all user-initiated scroll and zoom interactions for the lifetime
 * of the component. Covers three input vectors: touch drag, Ctrl+wheel, and
 * keyboard zoom shortcuts (Ctrl/Cmd +/-/0).
 *
 * The scroll is deferred by one frame to ensure the DOM has settled before
 * the position is applied. All blocking listeners are non-passive where
 * required so that preventDefault() takes effect.
 *
 * Args:
 *   pixels: Target vertical scroll offset in pixels from the top of the document.
 *
 * Returns:
 *   null — renders no DOM output.
 */
export default function ScrollAndLock({ pixels }: Props) {
  useEffect(() => {
    // Deferred to the next frame to allow the layout to stabilise before scrolling
    const scrollTimer = setTimeout(() => {
      window.scrollTo({
        top: pixels,
        behavior: "instant",
      });
    }, 50);

    // Non-passive listener required so preventDefault() can suppress native touch scroll
    const preventAllTouch = (e: TouchEvent) => {
      e.preventDefault();
    };

    // Blocks pinch-to-zoom and Ctrl+scroll on desktop; metaKey covers Cmd on macOS
    const preventDesktopZoomWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };

    // Blocks Ctrl/Cmd ++, --, and 0 keyboard zoom shortcuts across platforms
    const preventDesktopZoomKeyboard = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '0' || e.key === '=')) {
        e.preventDefault();
      }
    };

    document.addEventListener("touchmove", preventAllTouch, { passive: false });
    document.addEventListener("wheel", preventDesktopZoomWheel, { passive: false });
    document.addEventListener("keydown", preventDesktopZoomKeyboard);

    return () => {
      clearTimeout(scrollTimer);
      document.removeEventListener("touchmove", preventAllTouch);
      document.removeEventListener("wheel", preventDesktopZoomWheel);
      document.removeEventListener("keydown", preventDesktopZoomKeyboard);
    };
  }, [pixels]);

  return null;
}