"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

interface TypewriterProps {
  text: string;
  delay?: number;
  cps?: number;
  lineHeightPx?: number;
  fontSizePx?: number;
  className?: string;
  onComplete?: () => void;
}

/**
 * Computes a deterministic per-character rotation offset using a linear congruential generator.
 *
 * Args:
 *   i: Character index used as the seed for the hash.
 *
 * Returns:
 *   A stable rotation value in degrees within the range [-2, 2].
 */
function getStaticJitter(i: number) {
  const n = (i * 1103515245 + 12345) >>> 0;
  return ((n % 40) - 20) * 0.1; 
}


/**
 * Animated typewriter component that progressively reveals text character by character
 * with an irregular cadence and per-character rotation jitter to simulate handwritten input.
 *
 * Args:
 *   text: The full string to animate.
 *   delay: Optional start delay in seconds before the animation begins.
 *   cps: Target characters per second for the animation speed.
 *   lineHeightPx: Line height in pixels applied to the container.
 *   fontSizePx: Font size in pixels applied to the container.
 *   className: Optional additional CSS classes for the container element.
 *   onComplete: Optional callback invoked once all characters have been rendered.
 *
 * Returns:
 *   A div containing progressively revealed, jitter-animated characters and a pen cursor indicator.
 */
export default function Typewriter({
  text,
  delay = 0,
  cps = 50,
  lineHeightPx = 32,
  fontSizePx = 22,
  className = "",
  onComplete,
}: TypewriterProps) {
  
  // Segment text into atomic layout units to prevent orphaned leading spaces at line breaks.
  // Each segment is one of: a newline, a word with its trailing whitespace, or a standalone whitespace run.
  // - Pattern 1: Newlines (\n)
  // - Pattern 2: Word token followed by its trailing non-newline spaces (e.g. "Hello ") — keeps the space bound to its word
  // - Pattern 3: Isolated whitespace runs (e.g. explicit indentation)
  const segments = useMemo(() => {
    const regex = /(\n)|([^\s\n]+[^\S\n]*)|([^\S\n]+)/g;
    const parts = text.match(regex) || [];
    
    let currentIndex = 0;
    return parts.map((part) => {
      const segment = { text: part, start: currentIndex };
      currentIndex += part.length;
      return segment;
    });
  }, [text]);

  const chars = useMemo(() => Array.from(text), [text]);
  const [started, setStarted] = useState(false);
  const [count, setCount] = useState(0);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (count >= chars.length && count > 0 && onComplete) {
      onComplete();
    }
  }, [count, chars.length, onComplete]);

  useEffect(() => {
    setStarted(false);
    setCount(0);
    if (startRef.current) window.clearTimeout(startRef.current);
    startRef.current = window.setTimeout(() => setStarted(true), delay * 1000);
    return () => {
      if (startRef.current) window.clearTimeout(startRef.current);
    };
  }, [delay, text]);

  // Stop-motion render loop: fires at a fixed interval and advances the revealed character count
  // by a randomized batch size to produce an irregular, human-like typing cadence.
  useEffect(() => {
    if (!started) return;
    const INTERVAL_MS = 90;

    const interval = setInterval(() => {
      setCount((current) => {
        if (current >= chars.length) {
          clearInterval(interval);
          return current;
        }
        
        // Normalize character throughput so that adjusting INTERVAL_MS does not affect
        // perceived reading speed — cps remains the steady-state target regardless of tick rate.
        const avgCharsPerFrame = cps / (1000 / INTERVAL_MS);

        // Multiply by a random factor in (0.5, 2.0) to introduce natural burst variation;
        // a wider multiplier range produces larger swings between slow single-char ticks and fast multi-char jumps.
        const variance = (Math.random() * 1.5) + 0.5;
        
        let numToAdd = Math.round(avgCharsPerFrame * variance);
        
        if (Math.random() < 0.1) numToAdd = 0; // 10% chance of a full pause between frames
        if (numToAdd < 1 && Math.random() > 0.1) numToAdd = 1; // Guarantee at least one character advances per frame
        
        return Math.min(chars.length, current + numToAdd);
      });
    }, INTERVAL_MS);

    return () => clearInterval(interval);
  }, [started, chars, cps]);

  // Recompute pen offsets on every count change so the cursor appears to physically
  // tremble as each new character batch is revealed, avoiding a static frozen appearance.
  const penJitter = useMemo(() => ({
    x: Math.random() * 2 - 1,
    y: Math.random() * 2 - 1,
    rot: Math.random() * 4 - 2
  }), [count]);

  return (
    // Handwritten text container — preserves explicit whitespace and applies font and line sizing
    <div
      className={`whitespace-pre-wrap text-ink font-handwritten ${className}`}
      style={{ fontSize: `${fontSizePx}px`, lineHeight: `${lineHeightPx}px` }}
    >
      {segments.map((seg, i) => {
        
        // Newline segment — render as a bare <br> with no block wrapper to preserve consecutive blank lines
        if (seg.text === "\n") {
           return seg.start < count ? <br key={i} /> : null;
        }

        // Word + trailing space block — rendered as inline-block to keep the trailing space
        // bound to its preceding word and prevent it from wrapping to the next line in isolation
        return (
          <span key={i} style={{ display: "inline-block", whiteSpace: "pre" }}>
            {Array.from(seg.text).map((ch, charLocalIdx) => {
              const globalIdx = seg.start + charLocalIdx;
              
              if (globalIdx >= count) return null;

              // Spaces rendered as non-breaking to maintain visual fidelity inside inline-block spans
              if (ch === " ") {
                 return <span key={globalIdx}>&nbsp;</span>;
              }

              const rotation = getStaticJitter(globalIdx);

              return (
                <span
                  key={globalIdx}
                  style={{ 
                    display: "inline-block",
                    transform: `rotate(${rotation}deg) scale(1)`,
                    opacity: 1
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
        );
      })}

      {/* Animated pen cursor — visible during active typing, hidden once rendering is complete */}
      {started && count < chars.length && (
        <motion.span
            aria-hidden
            className="tw-pencil"
            animate={{ 
                opacity: 1, 
                x: -25 + penJitter.x, 
                y: -12 + penJitter.y,
                rotate: 35 + penJitter.rot 
            }}
            transition={{ duration: 0 }}
        />
      )}
    </div>
  );
}

