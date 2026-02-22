"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import Typewriter from "./Typewriter";
import { VictoryStickers } from "./BackgroundStickers";
import { createPortal } from "react-dom";


// Layout constants — letter paper dimensions in pixels
const LETTER_WIDTH = 340;  // Paper width
const LETTER_HEIGHT = 580; // Paper height

// Typography
const LINE_HEIGHT = 20;    // Line spacing in px
const FONT_SIZE = 18;      // Font size in px

// Inner padding
const PADDING_TOP = 19; 
const PADDING_LEFT = 10;             
const PADDING_RIGHT = 0;    

const HEART_VARIANTS = ["/coeur_s1.png", "/coeur_s2.png", "/coeur_s3.png", "/coeur_s4.png", "/coeur_s5.png"];

interface EnvelopeProps {
  onVictory?: () => void; // Optional callback fired when the user accepts the valentine
}

/**
 * Animated envelope experience component. Renders a sealed envelope that the user
 * opens by clicking the heart seal. Once opened, the letter unfolds and plays a
 * typewriter animation. After the user accepts, a cat character appears alongside
 * a confetti particle burst.
 *
 * Args:
 *   onVictory: Optional callback invoked when the user clicks the YES button.
 *
 * Returns:
 *   A full-screen interactive scene containing the envelope, letter, cat character,
 *   speech bubble, and heart-particle explosion.
 */
export default function Envelope({ onVictory }: EnvelopeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isFullSize, setIsFullSize] = useState(false);
  const [showButtons, setShowButtons] = useState(false);
  // Initial position aligned with the YES button so the layout feels intentional before interaction
  const [noBtnPos, setNoBtnPos] = useState({ x: 230, y: 480, rot: 0 });
  const [isAccepted, setIsAccepted] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  // Letter body text — memoized to avoid re-creating the string on every render
  const LETTER_TEXT = useMemo(
    () =>
    "Coucou ma princesse kako d'amour, \n\n" +
    "La St valentin approche, et en cette occasion j'aimerais te rappeler à quel point tu comptes pour moi.\n\n" +
    "Même si le chemin n'est pas toujours droit, les épreuves n'ont fait qu'enraciner davantage ce que je ressens. Mon amour pour toi est immuable.\n\n" +
    "Au milieu de tout ce décor, tu restes la seule fleur qui compte vraiment à mes yeux car tu as cette capacité naturelle à mettre de la couleur dans ma vie. Je ne me lasse pas de te voir t'épanouir jour après jour. C'est pourquoi j'ai à cœur de cultiver notre bonheur et de te protéger, simplement pour être sûr que ton éclat et ton sourire si précieux ne fanent jamais.\n\n" +
    "Fort de tout cet amour, je vous prie mini princesse de bien vouloir être ma valentine, pour que nous passions notre deuxième St Valentin côte à côte !!\n\n" +
    "Kiki :)",
    []
  );

  const width = 340;
  const height = 180;

  // Heart button interaction state — hover, press, and drop-exit animation frames
  const [isHeartHover, setIsHeartHover] = useState(false);
  const [isHeartPressed, setIsHeartPressed] = useState(false);
  const [heartDropFrame, setHeartDropFrame] = useState(0);

  // Stop-motion playhead state for each sequential animation stage
  const [pullFrame, setPullFrame] = useState(0);
  const [unfoldFrame, setUnfoldFrame] = useState(0);
  const [flapFrame, setFlapFrame] = useState(0);      
  const [descentFrame, setDescentFrame] = useState(0); 

  const noBtnAnimRef = useRef<number | null>(null);

  // Interpolated visual click count drives the heart scale; decoupled from raw clickCount for smooth easing
  const [visualClickCount, setVisualClickCount] = useState(0); 
  const [heartHoverFrame, setHeartHoverFrame] = useState(0);   
  const [heartPressFrame, setHeartPressFrame] = useState(0);   

  // Cat character stop-motion playhead
  const [catFrame, setCatFrame] = useState(0);
  // Default speech bubble text shown before any cat interaction
  const BASE_BUBBLE_TEXT = "Rendez-vous le 14 hihihi 🐈💕";
  

  const EXTRA_PHRASES = [
    "miaouuuuuu 😖🐈",
    "Oups raté ! (t'es trop nulle) ",
    "T'as vu comme je grimpe ? 🐈",
    "Vivement la St Valentin ! 💖"
  ];

  // Interactive cat speech bubble — text and reset key for animation replay
  const [bubbleText, setBubbleText] = useState(BASE_BUBBLE_TEXT);
  // Incrementing this key forces the cat animation useEffect to re-run from frame 0
  const [catInteractionKey, setCatInteractionKey] = useState(0);
  // Stable random tilt recomputed whenever the bubble text changes, so each phrase feels hand-placed
  const bubbleRotation = useMemo(() => Math.random() * 4 - 2, [bubbleText]);
  
  const [heartParticles, setHeartParticles] = useState<Array<{
    id: number; x: number; y: number; vx: number; vy: number; rot: number; vRot: number; variant: number; scale: number
  }>>([]);

  const [explosionFrame, setExplosionFrame] = useState(-1);

  useEffect(() => {
    setIsOpen(false);
    setIsFullSize(false);
    setShowButtons(false);
    setIsAccepted(false);

    setClickCount(0);
    setPullFrame(0);
    setUnfoldFrame(0);
    setFlapFrame(0);    
    setDescentFrame(0); 

    setHeartDropFrame(0);
    setIsHeartHover(false);
    setIsHeartPressed(false);
    setVisualClickCount(0);
    setHeartHoverFrame(0);
    setHeartPressFrame(0);

    setCatFrame(0);

  }, []);

  /**
   * Callback passed to the Typewriter component; reveals the response buttons
   * once the full letter text has finished animating.
   *
   * Returns:
   *   void
   */
  const handleTextFinished = () => {
    setShowButtons(true);
  };

  /**
   * Handles clicks on the heart wax seal. Requires three clicks to trigger the
   * open sequence; guards against re-triggering once the envelope is already open.
   *
   * Returns:
   *   void
   */
  const handleHeartClick = () => {
    if (isOpen) return;
    if (clickCount < 2) {
      setClickCount((prev) => prev + 1);
    } else {
      setClickCount(3);
      setTimeout(() => {
        setIsOpen(true);
        setTimeout(() => {
          setIsFullSize(true);
        }, 800);
      }, 500);
    }
  };

  // Heart scale interpolation loop — smoothly tracks visualClickCount toward the discrete clickCount
  // so the heart grows gradually rather than snapping to the target value on each click
  useEffect(() => {
    if (Math.abs(visualClickCount - clickCount) < 0.01) return;
    const id = window.setInterval(() => {
      setVisualClickCount((prev) => {
        const diff = clickCount - prev;
        if (Math.abs(diff) < 0.26) return clickCount;
        return prev + (diff > 0 ? 0.75 : -0.75);
      });
    }, 90); 
    return () => window.clearInterval(id);
  }, [clickCount, visualClickCount]);

  useEffect(() => {
    const target = isHeartHover ? 2 : 0;
    if (heartHoverFrame === target) return;
    const id = window.setInterval(() => {
      setHeartHoverFrame((prev) => (prev < target ? prev + 1 : prev - 1));
    }, 90); 
    return () => window.clearInterval(id);
  }, [isHeartHover, heartHoverFrame]);

  useEffect(() => {
    const target = isHeartPressed ? 1 : 0;
    if (heartPressFrame === target) return;
    const id = window.setInterval(() => {
      setHeartPressFrame((prev) => (prev < target ? prev + 1 : prev - 1));
    }, 90);
    return () => window.clearInterval(id);
  }, [isHeartPressed, heartPressFrame]);

  /**
   * Animates the NO button to a random position within the letter bounds when the
   * user attempts to interact with it, making it evasive.
   *
   * Returns:
   *   void
   */
  const moveNoButton = () => {
    if (noBtnAnimRef.current) clearInterval(noBtnAnimRef.current);

    const startX = noBtnPos.x;
    const startY = noBtnPos.y;

    const minX = 20;
    const maxX = 260;
    const minY = 50;
    const maxY = 510;

    const targetX = Math.random() * (maxX - minX) + minX;
    const targetY = Math.random() * (maxY - minY) + minY;

    let step = 0;
    const TOTAL_STEPS = 6; 
    const STEP_SPEED = 90; 

    noBtnAnimRef.current = window.setInterval(() => {
      step++;
      const progress = step / TOTAL_STEPS;
      const currentX = startX + (targetX - startX) * progress;
      const currentY = startY + (targetY - startY) * progress;
      const randomRot = Math.random() * 60 - 30;

      setNoBtnPos({ x: currentX, y: currentY, rot: randomRot });

      if (step >= TOTAL_STEPS) {
        if (noBtnAnimRef.current) clearInterval(noBtnAnimRef.current);
      }
    }, STEP_SPEED);
  };

  
  /**
   * Marks the proposal as accepted and fires the optional victory callback.
   *
   * Returns:
   *   void
   */
  const handleYesClick = () => {
    setIsAccepted(true);
    if (onVictory) {
      onVictory();
    }
  };
  // Stop-motion animation drivers — one effect per animation stage, each advancing
  // a frame counter at a fixed tick rate to produce the hand-drawn flip-book effect
  useEffect(() => {
    if (!isOpen || isFullSize) return;
    setPullFrame(0);
    const last = 6;
    const id = window.setInterval(() => {
      setPullFrame((f) => (f >= last ? last : f + 1));
    }, 90);
    return () => window.clearInterval(id);
  }, [isOpen, isFullSize]);

  useEffect(() => {
    if (!isFullSize) return;
    setUnfoldFrame(0);
    const last = 14; 
    const id = window.setInterval(() => {
      setUnfoldFrame((f) => {
        if (f >= last) {
          window.clearInterval(id);
          return f;
        }
        return f + 1;
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [isFullSize]);

  useEffect(() => {
    if (!isOpen) {
        setFlapFrame(0);
        return;
    }
    const maxFrame = 3; 
    const id = window.setInterval(() => {
      setFlapFrame((f) => Math.min(f + 1, maxFrame));
    }, 90); 
    return () => window.clearInterval(id);
  }, [isOpen]);

  useEffect(() => {
    if (!isFullSize) {
        setDescentFrame(0);
        return;
    }
    const maxFrame = 3; 
    const id = window.setInterval(() => {
      setDescentFrame((f) => Math.min(f + 1, maxFrame));
    }, 100); 
    return () => window.clearInterval(id);
  }, [isFullSize]);

  useEffect(() => {
    if (clickCount < 3) return;
    const id = window.setInterval(() => {
      setHeartDropFrame((f) => Math.min(f + 1, 3));
    }, 150);
    return () => window.clearInterval(id);
  }, [clickCount]);


  // Pre-computed pose keyframes for each animation stage
  const flapPoses = useMemo(() => [
    { rx: 0, rz: 0 },       
    { rx: 60, rz: 1.5 },    
    { rx: 120, rz: -1.2 },  
    { rx: 180, rz: 0.5 }    
  ], []);

  const descentPoses = useMemo(() => [
    { y: 0, x: 0, r: 0 },         
    { y: 50, x: -4, r: 2 },       
    { y: 160, x: 5, r: -3 },      
    { y: 600, x: -10, r: 15 }     
  ], []);

  const pullPoses = useMemo(
    () => [
      { y: 54, x: 0, visibleH: 18, rotZ: 0.2 },
      { y: 42, x: -1, visibleH: 28, rotZ: -0.2 },
      { y: 30, x: 1, visibleH: 42, rotZ: 0.15 },
      { y: 18, x: 0, visibleH: 60, rotZ: -0.1 },
      { y: 6, x: -1, visibleH: 84, rotZ: 0.08 },
      { y: -8, x: 1, visibleH: 112, rotZ: -0.06 },
      { y: -18, x: 0, visibleH: 140, rotZ: 0.04 },
    ],
    []
  );

  // Cat character poses — ascent animation from below the letter
  const catPoses = useMemo(() => [
    { y: 500, x: 0, r: 10 },  // First    
    { y: 500, x: -3, r: 0 },    
    { y: 500, x: 3, r: -10 },        
    { y: 475, x: -2, r: -1 }, 
    { y: 475, x: -2, r: 2 },
    { y: 460, x: -2, r: -2 } ,     
    { y: 455, x: -2, r: 0 }    // Last    
  ], []);

  const unfoldPoses = useMemo(() => {
    const frames = [];
    const totalFrames = 15;
    
    for (let i = 0; i < totalFrames; i++) {
        let clipTop = 0.33;
        let clipBottom = 0.33;
        let foldTopAngle = 170;
        let foldBottomAngle = 170;

        if (i <= 7) {
            const progress = i / 7;
            clipTop = 0.33 * (1 - progress);
            foldTopAngle = 170 * (1 - progress);
        } else {
            clipTop = 0;
            foldTopAngle = 0;
            const progress = (i - 7) / 7;
            clipBottom = 0.33 * (1 - progress);
            foldBottomAngle = 170 * (1 - progress);
        }

        const wobbleX = (i % 2 === 0 ? 1 : -1) * (1 - i/totalFrames); 
        const wobbleRot = (i % 3 === 0 ? 0.05 : -0.05) * (1 - i/totalFrames);

        frames.push({
            clipTop,
            clipBottom,
            foldTopAngle,
            foldBottomAngle,
            x: wobbleX,
            rotZ: wobbleRot,
            scaleY: 0.9 + (i/totalFrames) * 0.1
        });
    }
    frames.push({ clipTop: 0, clipBottom: 0, foldTopAngle: 0, foldBottomAngle: 0, x: 0, rotZ: 0, scaleY: 1 });
    return frames;
  }, []);

  const letterPose = (() => {
    if (!isOpen) {
      return {
        opacity: 0,
        x: 0, y: 60, rotate: 0, scaleY: 0.6,
        clipPath: `inset(33% 0px 33% 0px)`,
        foldTop: 180, foldBottom: 180
      };
    }
    if (isOpen && !isFullSize) {
      const p = pullPoses[Math.min(pullFrame, pullPoses.length - 1)];
      const visibleRatio = p.visibleH / LETTER_HEIGHT; 
      const insetVal = (1 - visibleRatio) / 2 * LETTER_HEIGHT;
      
      return {
        opacity: 1,
        x: p.x, y: p.y, rotate: p.rotZ, scaleY: 0.6,
        clipPath: `inset(${insetVal}px 0px ${insetVal}px 0px)`,
        foldTop: 175, foldBottom: 175
      };
    }
    const u = unfoldPoses[Math.min(unfoldFrame, unfoldPoses.length - 1)];
    const pxTop = LETTER_HEIGHT * u.clipTop;
    const pxBottom = LETTER_HEIGHT * u.clipBottom;
    return {
      opacity: 1,
      x: u.x, y: 0, rotate: u.rotZ, scaleY: u.scaleY,
      clipPath: `inset(${pxTop}px 0px ${pxBottom}px 0px)`,
      foldTop: u.foldTopAngle, foldBottom: u.foldBottomAngle
    };
  })();

  // Cat climb animation — starts after a short delay so the acceptance reaction
  // visually settles before the cat appears
  useEffect(() => {
    if (!isAccepted) {
        setCatFrame(0);
        return;
    }
    
    // Reset to frame 0 immediately so the first sprite is always shown during the delay
    setCatFrame(0);

    const START_DELAY = 1000;
    let intervalId: NodeJS.Timeout;

    const startTimeout = setTimeout(() => {
        const maxFrame = catPoses.length - 1;
        
        intervalId = setInterval(() => {
            setCatFrame((f) => {
                if (f >= maxFrame) {
                    clearInterval(intervalId); 
                    return maxFrame;
                }
                return f + 1;
            });
        }, 150);
    }, START_DELAY);

    return () => {
        clearTimeout(startTimeout); // Cancels the deferred start if the component unmounts or the key changes
        clearInterval(intervalId);  // Stops the in-progress animation if interaction fires mid-sequence
    };
  }, [isAccepted, catPoses, catInteractionKey]);

  /**
   * Resets the cat animation to frame 0 and picks a random phrase for the speech
   * bubble, giving each tap a distinct response.
   *
   * Returns:
   *   void
   */
  const handleCatClick = () => {
    setCatFrame(0);
    setCatInteractionKey((prev) => prev + 1);
    
    const randomIndex = Math.floor(Math.random() * EXTRA_PHRASES.length);
    setBubbleText(EXTRA_PHRASES[randomIndex]);
  };

  // Pre-computed heart particle frames — physics simulation run once at mount so the
  // stop-motion playback loop only needs to index into the result array
  const explosionPoses = useMemo(() => {
    const frames = [];
    const PARTICLE_COUNT = 40;
    
    // Initialise particle state with random velocities, rotations, and sprite variants
    let state = Array.from({ length: PARTICLE_COUNT }).map((_, i) => ({
      id: i,
      x: 0, 
      y: 0, 
      vx: (Math.random() - 0.5) * 50,    
      vy: -Math.random() * 40 - 30,      
      rot: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 50, // High angular velocity amplifies the stop-motion stutter effect
      scale: 0.2 + Math.random() * 0.2,
      variant: Math.floor(Math.random() * HEART_VARIANTS.length)
    }));

    // Advance simulation for 30 frames, snapshotting each state for playback
    for (let f = 0; f < 30; f++) {
      frames.push(state.map(p => ({ ...p })));

      state = state.map(p => {
        // Large per-frame jitter (up to ±15°) exaggerates the hand-drawn wobble on each heart
        const jitter = (Math.random() * 30) - 15;

        return {
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + 12,       // Gravity
          vx: p.vx * 0.9,      // Air resistance
          rot: p.rot + p.vRot + jitter 
        };
      });
    }
    return frames;
  }, []);
  
  // Explosion playback loop — ~8 fps (120 ms tick) to match the envelope's stop-motion cadence
  useEffect(() => {
    if (!isAccepted) return;

    setExplosionFrame(0);

    const id = setInterval(() => {
      setExplosionFrame((f) => {
        if (f >= explosionPoses.length - 1) {
          clearInterval(id);
          return f;
        }
        return f + 1;
      });
    }, 120); 

    return () => clearInterval(id);
  }, [isAccepted, explosionPoses]);

  // Shared background style for all envelope flap faces
  const envelopeFlapStyle = {
    backgroundColor: "#fdf6e3",
    backgroundImage: "url('/enveloppe.png')",
    backgroundRepeat: "repeat",
    backgroundSize: "500px",
    backgroundBlendMode: "multiply" as const,
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      
      {/* Hidden SVG filter definition — displacement map applied globally to simulate pencil-drawn stroke imperfection */}
      <svg className="absolute w-0 h-0">
        <defs>
          <filter id="pencil-filter">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="5" result="noise" />
            <feGaussianBlur in="noise" stdDeviation="2.5" result="smoothedNoise" />
            <feDisplacementMap in="SourceGraphic" in2="smoothedNoise" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      
      {/* Envelope body — animates descent and fades out when the letter expands to full size */}
      <motion.div
        className="fixed z-20"
        animate={{
          opacity: descentFrame >= 3 ? 0 : 1,
          y: descentPoses[Math.min(descentFrame, descentPoses.length - 1)].y,
          x: descentPoses[Math.min(descentFrame, descentPoses.length - 1)].x,
          rotate: descentPoses[Math.min(descentFrame, descentPoses.length - 1)].r,
          pointerEvents: isFullSize ? "none" : "auto",
        }}
        transition={{ duration: 0 }}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          left: `calc(50% - ${width / 2}px)`,
          top: `calc(50% - ${height / 2}px)`,
        }}
      >
        <div className="absolute inset-0 bg-[#e0cda8] rounded-sm shadow-xl z-0" />
        <div className="absolute left-0 top-0 h-full w-full z-20 pointer-events-none" style={{ ...envelopeFlapStyle, clipPath: "polygon(0 0, 0% 100%, 50% 50%)" }} />
        <div className="absolute left-0 top-0 h-full w-full z-20 pointer-events-none" style={{ ...envelopeFlapStyle, clipPath: "polygon(100% 0, 100% 100%, 50% 50%)" }} />
        <div className="absolute left-0 bottom-0 w-full h-full z-30 pointer-events-none" style={{ ...envelopeFlapStyle, clipPath: "polygon(0 100%, 100% 100%, 50% 50%)", filter: "drop-shadow(0px -2px 4px rgba(0,0,0,0.05))" }} />
        
        <svg className="absolute inset-0 w-full h-full z-30 pointer-events-none overflow-visible" viewBox={`0 0 ${width} ${height}`}>
          <g style={{ filter: "url(#pencil-filter)" }} stroke="#5a4a42" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.8">
            <rect x="2" y="2" width={width - 4} height={height - 4} rx="4" />
            <path d={`M 2 ${height - 2} L ${width / 2} ${height / 2} L ${width - 2} ${height - 2}`} />
            <line x1="2" y1="2" x2={width / 2} y2={height / 2} />
            <line x1={width - 2} y1="2" x2={width / 2} y2={height / 2} />
          </g>
        </svg>

        <motion.div
          className="absolute left-0 top-0 w-full h-full z-40 origin-top"
          initial={{ rotateX: 0 }}
          animate={{ 
            rotateX: flapPoses[Math.min(flapFrame, flapPoses.length - 1)].rx,
            rotateZ: flapPoses[Math.min(flapFrame, flapPoses.length - 1)].rz 
          }}
          transition={{ duration: 0 }}
          style={{ ...envelopeFlapStyle, backgroundColor: "#f2e8d5", clipPath: "polygon(0 0, 100% 0, 50% 55%)" }}
        >
            <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible" viewBox={`0 0 ${width} ${height}`}>
                <g style={{ filter: "url(#pencil-filter)" }} stroke="#5a4a42" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="1">
                    <path strokeWidth="6" d={`M 2 2 L ${width / 2} ${height * 0.55} L ${width - 2} 2`} />
                    <line strokeWidth="3" x1="2" y1="2" x2={width - 2} y2="2" />
                </g>
            </svg>
        </motion.div>

        <motion.button 
          onClick={handleHeartClick}
          onMouseEnter={() => setIsHeartHover(true)}
          onMouseLeave={() => { setIsHeartHover(false); setIsHeartPressed(false); }}
          onMouseDown={() => setIsHeartPressed(true)}
          onMouseUp={() => setIsHeartPressed(false)}
          onTouchStart={() => setIsHeartPressed(true)}
          onTouchEnd={() => setIsHeartPressed(false)}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-20 h-20 bg-transparent border-none p-0 m-0 cursor-pointer outline-none flex items-center justify-center"
          animate={{ 
            y: clickCount === 3 ? [0, 50, 150, 500][heartDropFrame] : 0,
            opacity: heartDropFrame >= 2 ? 0 : 1,
            scale: clickCount === 3 ? 1 : (
                1 + (visualClickCount * 0.3) + (heartHoverFrame * 0.05) - (heartPressFrame * 0.05)
            ),
            rotate: (heartPressFrame * 5) + (heartHoverFrame * -2.5) + (Math.sin(visualClickCount * Math.PI) * 10)
          }}
          transition={{ duration: 0 }}
        >
          <img
            src="/coeur.png"
            alt="Ouvrir"
            className="w-1/3 h-1/3 object-contain drop-shadow-md select-none"
            style={{ filter: "drop-shadow(0px 2px 3px rgba(0,0,0,0.3))" }}
          />
        </motion.button>
      </motion.div>

      {/* Letter panel — fixed-size container; pointer events disabled until fully unfolded */}
      <div
        className="fixed inset-0 flex items-center justify-center z-50"
        style={{ pointerEvents: isFullSize ? "auto" : "none",
          marginTop: "-130px",
         }}
      >
        <motion.div
          className="bg-[#fffbf0] texture-paper ruled-paper rounded-md overflow-hidden"
          style={{
            width: LETTER_WIDTH,
            height: LETTER_HEIGHT,
            perspective: "1000px",
            position: "relative",
            transformOrigin: "center center",
            transformStyle: "preserve-3d",
            willChange: "transform, clip-path, opacity",
            pointerEvents: "auto",
            // @ts-ignore
            "--lh": `${LINE_HEIGHT}px`,
            fontSize: `${FONT_SIZE}px`,
          }}
          animate={{
            opacity: letterPose.opacity,
            x: letterPose.x,
            y: letterPose.y,
            rotate: letterPose.rotate,
            scaleY: letterPose.scaleY,
            clipPath: letterPose.clipPath,
          }}
          transition={{ duration: 0 }}
        >

          {/* Top fold panel (3D, currently unused) */}
          {/* <motion.div
             className="!absolute left-0 top-0 w-full bg-[#eaddcf] texture-paper origin-bottom z-50"
             style={{ 
               height: "33.5%", 
               borderBottom: "1px solid rgba(0,0,0,0.1)",
               backfaceVisibility: "visible", // Required so the panel remains visible during rotateX
             }}
             animate={{
               rotateX: letterPose.foldTop,
               z: 10, // Offset prevents z-fighting with the paper surface
               opacity: letterPose.foldTop < 2 ? 0 : 1, // Hide once fully flat to avoid aliasing artifacts
             }}
             transition={{ duration: 0 }}
          /> */}

          {/* Bottom fold panel (3D, currently unused) */}
          {/* <motion.div
             className="!absolute left-0 bottom-0 w-full bg-[#eaddcf] texture-paper origin-top z-50"
             style={{ 
               height: "33.5%",
               borderTop: "1px solid rgba(0,0,0,0.1)",
               backfaceVisibility: "visible", // Required so the panel remains visible during rotateX
             }}
             animate={{
               rotateX: -letterPose.foldBottom,
               z: 10, // Offset prevents z-fighting with the paper surface
               opacity: letterPose.foldBottom < 2 ? 0 : 1, // Hide once fully flat to avoid aliasing artifacts
             }}
             transition={{ duration: 0 }}
          /> */}
          
          <svg className="!absolute inset-0 w-full h-full pointer-events-none overflow-visible z-0" viewBox={`0 0 ${LETTER_WIDTH} ${LETTER_HEIGHT}`}>
            <g style={{ filter: "url(#pencil-filter)" }} stroke="#5a4a42" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.8">
                <rect x="2" y="2" width={LETTER_WIDTH - 4} height={LETTER_HEIGHT - 4} rx="4" />
            </g>
          </svg>
        
          {/* Letter content — text area and response buttons */}
            <div className="relative z-10 w-full h-full overflow-y-auto flex flex-col items-center">
              {isFullSize && (
                <div className="w-full flex flex-col h-full">
                  
                  {/* Typewriter text area with controlled internal padding */}
                  <div 
                    className="h-full box-border w-auto"
                    style={{ 
                        paddingTop: `${PADDING_TOP}px`, 
                        paddingLeft: `${PADDING_LEFT}px`,
                        paddingRight: `${PADDING_RIGHT}px`,
                        paddingBottom: "20px"
                    }}
                  >
                    <Typewriter 
                        delay={0.8} 
                        text={LETTER_TEXT} 
                        cps={70} 
                        lineHeightPx={LINE_HEIGHT}
                        fontSizePx={FONT_SIZE} 
                        onComplete={handleTextFinished}
                    />
                  </div>

                  {/* Flexible spacer to push buttons toward the bottom of the letter */}
                  <div className="flex-grow" />

                  {/* Response buttons — hidden after acceptance to prevent duplicate submissions */}
                  {!isAccepted && (
                  <motion.div
                    className="absolute inset-0 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: showButtons ? 1 : 0 }}
                    transition={{ duration: 0 }}
                  >
                    {/* YES button — confirms acceptance and triggers the victory sequence */}
                    <div 
                        className="absolute flex items-center pointer-events-auto" 
                        style={{ left: "100px", top: "525px", gap: "10px" }}
                    >
                      <span className="text-2xl font-bold text-ink font-handwritten select-none pt-1">Ouiiiii</span>
                      <div 
                        onClick={handleYesClick}
                        className="relative w-10 h-10 min-w-[40px] cursor-pointer transition-transform duration-200 hover:scale-110 active:scale-95 flex-shrink-0"
                      >
                         <svg width="40" height="40" viewBox="0 0 40 40" className="overflow-visible block">
                            <path d="M 4 4 C 12 2, 28 2, 36 4 C 38 12, 38 28, 36 36 C 28 38, 12 38, 4 36 C 2 28, 2 12, 4 4 Z" stroke="#5a4a42" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "none" }} />
                         </svg>
                      </div>
                    </div>

                    {/* NO button — evades the cursor on hover/touch by jumping to a random position */}
                    <motion.div
                      className="absolute top-0 left-0 z-50 flex items-center pointer-events-auto"
                      animate={{ 
                          x: noBtnPos.x, 
                          y: noBtnPos.y, 
                          rotate: noBtnPos.rot 
                      }}
                      style={{ gap: "10px", top: "45px" }}
                      transition={{ duration: 0 }}
                    >
                      <span className="text-xl text-ink/60 font-handwritten select-none pt-1">Non...</span>
                      <div
                        onMouseEnter={moveNoButton}
                        onTouchStart={moveNoButton}
                        className="relative w-10 h-10 min-w-[40px] cursor-not-allowed flex-shrink-0"
                      >
                        <svg width="40" height="40" viewBox="0 0 40 40" className="overflow-visible block">
                            <path d="M 4 4 C 12 2, 28 2, 36 4 C 38 12, 38 28, 36 36 C 28 38, 12 38, 4 36 C 2 28, 2 12, 4 4 Z" stroke="#5a4a42" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" style={{ filter: "none" }} />
                         </svg>
                      </div>
                    </motion.div>
                  </motion.div>
                  )}

                </div>
              )}
            </div>
          
          {/* Cat speech bubble — re-mounts with a new key on each text change to replay the entrance animation */}
          {isAccepted && (
            <motion.div
                key={bubbleText}
                initial={{ opacity: 0, scale: 0.8, y: 20, rotate: bubbleRotation }}
                animate={{ opacity: 1, scale: 1, y: 0, rotate: bubbleRotation }}
                transition={{ duration: 0 }}
                className="absolute z-50 flex flex-col items-center justify-center text-center pointer-events-none"
                style={{ 
                    bottom: "140px", 
                    left: "25%", 
                    transform: "translateX(-50%)", 
                    width: "250px", 
                    height: "50px",
                    filter: "drop-shadow(2px 4px 6px rgba(0,0,0,0.1))" 
                }}
            >
              {/* Sketch-style border rendered as an SVG rect with the pencil displacement filter */}
                    <svg className="absolute inset-0 w-full h-full overflow-visible z-1">
                        <g style={{ filter: "url(#pencil-filter)" }}>
                            <rect 
                                x="0" y="0" 
                                width="100%" height="100%" 
                                rx="30" 
                                fill="transparent" 
                                stroke="#2c2c2c" 
                                strokeWidth="3"
                            />
                        </g>
                    </svg>
                <div 
                    className="texture-paper p-4 relative flex flex-col items-center justify-center"
                    style={{
                        backgroundColor: "#666666",
                        borderRadius: "40px",
                        minHeight: "50px",
                        width: "100%",
                    }}
                >
                    <p className="font-handwritten text-xl text-ink leading-snug whitespace-pre-wrap"
                        style={{ 
                          color: "#f0ede4",
                          bottom: "-8px",
                         }}>
                        {bubbleText}
                    </p>
                    
                    {/* Speech bubble tail — drawn with an SVG path and the pencil filter for visual consistency */}
                    <div 
                        className="absolute z-0"
                        style={{
                            bottom: "-3px", 
                            left: "-18%", 
                            transform: "translateX(-50%)", 
                            width: "30px", height: "20px"
                        }}
                    >
                        <svg width="30" height="20" viewBox="0 0 30 20" className="overflow-visible">
                            <g style={{ filter: "url(#pencil-filter)" }}>
                                <path 
                                    d="M 0 0 L 10 20 L 30 0" 
                                    fill="#666666" 
                                    stroke="#2c2c2c" 
                                    strokeWidth="3" 
                                    strokeLinejoin="round"
                                />
                            </g>
                        </svg>
                    </div>

                    {/* Background patch that conceals the bubble border behind the tail join */}
                    <div 
                         className="absolute w-6 h-2 bg-[#d6d1c1] z-0"
                         style={{ bottom: "2px", left: "30%", transform: "translateX(-50%)" }}
                    />
                </div>
            </motion.div>
          )}

          {/* Cat character — peeks up from below the letter; positioned via an offset top to allow y-translation into view */}
          {isAccepted && (
          <motion.div
          key={`cat-${catInteractionKey}`}
          onClick={handleCatClick}
            className="absolute left-0 right-0 z-[60] flex justify-center pointer-events-auto cursor-pointer"
            style={{ 
                top: "-612px",       // Anchored above the letter so the animated y offset brings it into the visible area
                height: "25%",   // Height defines the coordinate space for the y animation range
                overflow: "visible" 
            }}
            animate={{
                y: catPoses[catFrame].y,
                x: catPoses[catFrame].x,
                rotate: catPoses[catFrame].r
            }}
            transition={{ duration: 0 }} 
          >
            <img 
                src={catFrame === catPoses.length - 1 ? "/chat2.png" : "/chat1.png"} 
                alt="Cat Peeking"
                className="w-40 object-contain drop-shadow-md origin-bottom" 
                style={{ 
                    filter: "sepia(0.3) drop-shadow(0px 4px 6px rgba(0,0,0,0.1))" 
                }}
            />
          </motion.div>
          )}
        </motion.div>
      </div>
      {/* Victory sticker burst — rendered after the user accepts */}
      {isAccepted && (
        <VictoryStickers/>
      )}
    </div>
  );
}