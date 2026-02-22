"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

// Background sticker image sources — cycled across all position entries
const BG_IMAGES = [
  "/paw.png", "/paw2.png", "/flower.png", "/flower6.png", 
  "/flower2.png", "/flower3.png", "/flower4.png", "/flower5.png",
  "/flower4.png", "/flower.png", "/flower6.png", "/flower5.png",
  "/flower3.png",
];

const BG_POSITIONS = [
  // Zone 1: Sky (top: -10% to 31%)
  
  // Row 1 — topmost
  { top: "-8%", left: "5%", rot: 12, scale: 0.9 },     // paw
  { top: "-5%", left: "22%", rot: -15, scale: 1.15 },  // paw2
  { top: "-6%", left: "45%", rot: 8, scale: 0.85 },    // flower (Blue)
  { top: "-2%", left: "65%", rot: -5, scale: 1.05 },   // flower6 (Orange)
  { top: "-7%", left: "85%", rot: 20, scale: 1.2 },    // flower2 (Sunflower)

  // Row 2 — upper
  { top: "5%", left: "-5%", rot: -22, scale: 1.1 },    // flower3 (Red)
  { top: "8%", left: "15%", rot: 5, scale: 0.9 },      // flower4 (Purple)
  { top: "4%", left: "35%", rot: -10, scale: 0.8 },    // flower5 (Poppy)
  { top: "10%", left: "55%", rot: 15, scale: 1.1 },    // flower4 (Purple)
  { top: "6%", left: "75%", rot: -8, scale: 0.95 },    // flower (Blue)
  { top: "3%", left: "98%", rot: 25, scale: 1.2 },     // flower6 (Orange)

  // Row 3 — approaching the letter
  { top: "18%", left: "2%", rot: 10, scale: 0.85 },   // flower5 (Poppy)
  { top: "22%", left: "20%", rot: -18, scale: 1.05 },  // flower3 (Red)
  { top: "16%", left: "40%", rot: 6, scale: 0.9 },     // paw (image cycle restarts)
  { top: "25%", left: "50%", rot: -5, scale: 0.8 },    // paw2
  { top: "19%", left: "65%", rot: 12, scale: 1.1 },    // flower (Blue)
  { top: "26%", left: "76%", rot: -15, scale: 0.95 },  // flower6 (Orange)

  // Row 4 — boundary of the clear center zone
  { top: "29%", left: "-8%", rot: -5, scale: 1.15 },   // flower2 (Sunflower)
  { top: "30%", left: "12%", rot: 20, scale: 0.8 },    // flower3 (Red)
  { top: "28%", left: "92%", rot: -10, scale: 1.2 },   // flower4 (Purple)
  { top: "31%", left: "30%", rot: 8, scale: 0.85 },    // flower5 (Poppy)

  // Zone 2: Side flanks (top: 32% to 58%) — center column left clear
  
  // Left and right edges only
  { top: "45%", left: "-5%", rot: 15, scale: 1.0 },   // flower4 (Purple)
  { top: "10%", left: "30%", rot: -20, scale: 0.9 },  // flower (Blue)
  { top: "42%", left: "93%", rot: 10, scale: 1.1 },    // flower6 (Orange)
  { top: "55%", left: "98%", rot: -5, scale: 0.85 },   // flower5 (Poppy)
  { top: "45%", left: "102%", rot: 25, scale: 1.2 },   // flower3 (Red)

  // Zone 3: Footer (top: 59% to 100%)
  
  // Row 1 — just below the letter
  { top: "60%", left: "4%", rot: -12, scale: 0.95 },   // paw
  { top: "63%", left: "25%", rot: 8, scale: 1.1 },     // paw2
  { top: "59%", left: "48%", rot: -5, scale: 0.85 },   // flower (Blue)
  { top: "62%", left: "68%", rot: 18, scale: 1.0 },    // flower6 (Orange)
  { top: "61%", left: "90%", rot: -15, scale: 1.15 },  // flower2 (Sunflower)

  // Row 2 — lower mid
  { top: "72%", left: "-2%", rot: 22, scale: 1.05 },   // flower3 (Red)
  { top: "75%", left: "18%", rot: -10, scale: 0.9 },   // flower4 (Purple)
  { top: "13%", left: "85%", rot: 5, scale: 0.8 },     // flower5 (Poppy)
  { top: "76%", left: "58%", rot: -20, scale: 1.2 },   // flower4 (Purple)
  { top: "73%", left: "80%", rot: 12, scale: 0.9 },    // flower (Blue)
  { top: "75%", left: "100%", rot: -8, scale: 1.1 },   // flower6 (Orange)

  // Row 3 — page bottom
  { top: "85%", left: "8%", rot: -15, scale: 1.15 },   // flower5 (Poppy)
  { top: "88%", left: "30%", rot: 20, scale: 0.85 },   // flower3 (Red)
  { top: "82%", left: "45%", rot: -5, scale: 1.0 },    // paw
  { top: "89%", left: "70%", rot: 15, scale: 0.95 },   // paw2
  { top: "84%", left: "92%", rot: -12, scale: 1.2 },   // flower (Blue)

  // Row 4 — bottom overflow
  { top: "95%", left: "0%", rot: 8, scale: 0.9 },      // flower6 (Orange)
  { top: "98%", left: "20%", rot: -25, scale: 1.1 },   // flower2 (Sunflower)
  { top: "94%", left: "45%", rot: 10, scale: 0.8 },    // flower3 (Red)
  { top: "72%", left: "38%", rot: -5, scale: 1.05 },   // flower4 (Purple)
  { top: "96%", left: "85%", rot: 18, scale: 0.9 },    // flower5 (Poppy)
];


// Victory sticker image sources (hearts)
const HEART_IMAGES = [
  "/coeur_s1.png", "/coeur_s2.png", "/coeur_s3.png", 
  "/coeur_s4.png", "/coeur_s5.png", "/coeur_s6.png",
  "/coeur_s7.png", "/coeur_s8.png", "/coeur_s9.png",
  "/coeur_s10.png"
];

// Fixed positions distributed across the viewport
const HEART_POSITIONS = [
  // Top-left corner
  { top: "2%", left: "-3%", rot: -15, scale: 1.3 },
  { top: "-2%", left: "75%", rot: 10, scale: 1.5 },
  // Top-right corner
  { top: "4%", left: "84.5%", rot: 8, scale: 1.2 },
  { top: "50%", left: "-3.8%", rot: -13, scale: 1.0 },
  // Middle
  { top: "26%", left: "-3.3%", rot: 2, scale: 1.08 },
  { top: "43%", left: "85%", rot: 15, scale: 1.1 },
  // Bottom-left
  { top: "73%", left: "20%", rot: 12, scale: 1.2 },
  { top: "11.2%", left: "53%", rot: -18, scale: 0.5 },
  // Bottom-right
  { top: "74%", left: "80%", rot: -12, scale: 1.3 },
  { top: "80%", left: "68%", rot: 25, scale: 1.0 },
  // Additional
  { top: "26%", left: "60%", rot: 5, scale: 1.5 },
  { top: "56%", left: "15%", rot: -8, scale: 0.9 },
];


/**
 * Shared animated sticker atom. Renders a single decorative image at a fixed
 * absolute position and runs a continuous idle animation (alternating between a
 * tilt and a scale pulse). Supports an optional staggered entrance, used by the
 * victory overlay to reveal stickers one at a time.
 *
 * Args:
 *   src: Image URL for the sticker asset.
 *   pos: Position descriptor containing top/left/right/bottom offsets, base
 *        rotation in degrees, and base scale.
 *   index: Stagger order index; controls the entrance delay when stagger is true.
 *   stagger: When true, the sticker is hidden until its stagger delay has elapsed.
 *
 * Returns:
 *   A motion.img absolutely positioned at pos, or null before its entrance delay.
 */
const Sticker = ({ src, pos, index = 0, stagger = false }: { src: string; pos: any; index?: number; stagger?: boolean }) => {
  const [state, setState] = useState(0);
  const [isTilt, setIsTilt] = useState(true);
  const [isVisible, setIsVisible] = useState(!stagger); // Background stickers are visible immediately; victory stickers wait for their stagger delay

  const baseScale = pos.scale || 1;

  // Staggered entrance: each victory sticker mounts after (index * 150 ms) to create
  // a sequential pop-in effect rather than all stickers appearing simultaneously
  useEffect(() => {
    if (!stagger) return; // Background stickers skip the delay

    const timeout = setTimeout(() => {
      setIsVisible(true);
    }, index * 150); // Smaller multiplier = faster cascade

    return () => clearTimeout(timeout);
  }, [index, stagger]);


  // Idle breathing animation: random initial delay prevents all stickers from
  // animating in lockstep, and a random interval keeps the motion feeling organic
  useEffect(() => {
    const initialDelay = Math.random() * 2000;
    let timeoutId: NodeJS.Timeout;

    const loop = () => {
      setIsTilt(Math.random() < 0.9); // 90% tilt, 10% scale pulse
      setState((prev) => (prev === 0 ? 1 : 0));
      
      const nextInterval = 500 + Math.random() * 1500;
      timeoutId = setTimeout(loop, nextInterval);
    };

    const startTimeout = setTimeout(loop, initialDelay);
    return () => {
      clearTimeout(startTimeout);
      clearTimeout(timeoutId);
    };
  }, []);

  const variants = {
    base: { 
      rotate: pos.rot, 
      scale: baseScale, 
      opacity: 1,
      filter: "none",
    },
    active: {
      rotate: isTilt ? pos.rot * -1.5 : pos.rot,
      scale: isTilt ? baseScale : baseScale * 1.2, 
      opacity: 1,
      filter: "none",
    }
  };

  // Deferred until the entrance delay has elapsed; renders nothing before that point
  if (!isVisible) return null;

  return (
    <motion.img
      src={src}
      alt="sticker"
      className="!absolute !w-16 !h-16 object-contain pointer-events-none select-none"
      style={{ 
        top: pos.top, 
        left: pos.left, 
        right: pos.right, 
        bottom: pos.bottom,
        width: "64px", 
        height: "64px" 
      }}
      // Pop-in entrance plays on mount when isVisible flips to true
      initial={{ scale: 0, opacity: 0 }}
      animate={state === 1 ? "active" : "base"}
      variants={variants}
      transition={{ duration: 0 }} // Pure stop-motion — no tween interpolation
    />
  );
};

/**
 * Renders the decorative background layer of static stickers that tile around
 * the viewport edges. Also preloads heart and cat assets used by other components
 * to prevent visual pop-in when the victory sequence plays.
 *
 * Returns:
 *   A fragment containing the sticker grid overlay and a hidden preload container.
 */
export default function BackgroundStickers() {
  return (
    <>
      {/* Background sticker grid — non-interactive absolute overlay covering the full viewport */}
      <div className="!absolute inset-0 w-full h-full z-0 overflow-hidden pointer-events-none">
        {BG_POSITIONS.map((pos, i) => (
          <Sticker 
            key={i} 
            src={BG_IMAGES[i % BG_IMAGES.length]} 
            pos={pos} 
            stagger={false} 
          />
        ))}
      </div>

      {/* Hidden preload container — forces the browser to fetch heart and cat images before they are needed */}
      <div style={{ display: "none" }} aria-hidden="true">
        {HEART_IMAGES.map((src, i) => (
            <img key={`preload-heart-${i}`} src={src} alt="" />
        ))}
        <img src="/chat2.png" alt="" />
        <img src="/chat1.png" alt="" />
      </div>
    </>
  );
}

/**
 * Renders the post-acceptance victory overlay: a set of heart stickers that
 * appear one by one in sequence using the Sticker component's stagger mechanism.
 *
 * Returns:
 *   A fixed full-screen container populated with staggered heart sticker instances.
 */
export function VictoryStickers() {
  return (
    // Fixed overlay — sits above all content and covers the full viewport
    <div className="fixed inset-0 w-full h-full z-[100] overflow-hidden pointer-events-none">
      {HEART_POSITIONS.map((pos, i) => (
        <Sticker 
          key={i} 
          index={i} // Drives the per-sticker entrance delay: delay = index * 150 ms
          src={HEART_IMAGES[i % HEART_IMAGES.length]} 
          pos={pos} 
          stagger={true} // Enables the sequential pop-in cascade
        />
      ))}
    </div>
  );
}