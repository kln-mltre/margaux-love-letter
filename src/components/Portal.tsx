"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Renders children outside the current React tree by mounting them directly into
 * `document.body` via a React portal. Mounting is deferred until after hydration
 * to prevent server/client DOM mismatches in Next.js.
 *
 * Args:
 *   children: React node(s) to be rendered into the document body portal.
 *
 * Returns:
 *   null on the server and during initial hydration; a React portal on the client.
 */
export default function Portal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  // SSR guard: document.body is unavailable during server-side rendering, so the portal
  // is only created once the component has confirmed it is running in the browser.
  if (!mounted) return null;

  // Portal target — children are injected at the root of the document body
  return createPortal(children, document.body);
}