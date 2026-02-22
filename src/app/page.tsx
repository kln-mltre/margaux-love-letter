"use client";
import { useState, useEffect } from "react";
import Envelope from "@/components/Envelope";
import BackgroundStickers from "@/components/BackgroundStickers";

/**
 * Root page component. Renders the full-screen envelope experience on mobile
 * and a QR-code redirect screen on desktop. Detects screen size after mount
 * to avoid a server/client hydration mismatch before switching views.
 *
 * Returns:
 *   A fixed full-screen container with the background sticker layer and either
 *   the interactive envelope scene (mobile) or the desktop redirect panel.
 */
export default function Home() {
  const [showVictory, setShowVictory] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  // QR code stop-motion hover state — frame counter and tick drive scale and wobble
  const [qrHovered, setQrHovered] = useState(false);
  const [qrState, setQrState] = useState({ frame: 0, tick: 0 });

  // Deferred mount flag prevents the mobile/desktop branch from rendering on the server,
  // where window.innerWidth is unavailable, avoiding a hydration mismatch
  useEffect(() => {
    setMounted(true); 
    const checkScreenSize = () => setIsMobile(window.innerWidth < 768);
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Advances or retreats the QR frame counter toward the hover target at a fixed
  // tick rate to produce a stop-motion scale-in/out transition on pointer enter/leave
  useEffect(() => {
    const target = qrHovered ? 4 : 0;
    const id = setInterval(() => {
      setQrState(prev => {
        let nextFrame = prev.frame;
        if (prev.frame < target) nextFrame++;
        else if (prev.frame > target) nextFrame--;
        return { frame: nextFrame, tick: prev.tick + 1 };
      });
    }, 120); 
    return () => clearInterval(id);
  }, [qrHovered]);

  // Scale keyframes for the QR hover animation — sized for desktop display density
  const qrScales = [1, 1.05, 1.1, 1.15, 1.15];
  const isWobbling = (qrHovered || qrState.frame > 0) && qrState.frame < 4;
  const qrWobbleRot = isWobbling ? (qrState.tick % 2 === 0 ? 2 : -2) : 0;
  const qrWobbleX = isWobbling ? (qrState.tick % 2 === 0 ? 1 : -1) : 0;
  const qrWobbleY = isWobbling ? (qrState.tick % 3 === 0 ? 1 : -1) : 0;

  return (
    <main className="fixed top-[-4vh] left-0 w-full h-[120vh] bg-paper overflow-hidden z-0 texture-paper">
      
      <BackgroundStickers />
      
      {/* Mobile view — full interactive envelope experience */}
      {mounted && isMobile && (
        <Envelope onVictory={() => setShowVictory(true)} />
      )}

      {/* Desktop view — redirects to the mobile URL via an animated QR code */}
      {mounted && !isMobile && (
        <div className="absolute inset-0 w-full h-[100vh] flex flex-col items-center justify-center z-50">
          <div className="flex flex-col items-center max-w-md p-8 text-center mt-12"
          style={{
            marginTop: '110px',
          }}>
            
            <h2 className="font-handwritten text-4xl text-ink mb-12 leading-relaxed"
            style={{
              fontSize: '24px',
              marginBottom: '20px',
            }}>
              Oups ! Cette lettre a été conçue pour être ouverte sur un téléphone...
            </h2>
            
            {/* SVG filter definition placed outside the animated container so transforms don't invalidate the filter reference */}
            <svg className="absolute w-0 h-0" style={{ pointerEvents: 'none' }}>
              <defs>
                <filter id="pencil-filter-pc">
                  <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="5" result="noise" />
                  <feGaussianBlur in="noise" stdDeviation="2.5" result="smoothedNoise" />
                  <feDisplacementMap in="SourceGraphic" in2="smoothedNoise" scale="5" xChannelSelector="R" yChannelSelector="G" />
                </filter>
              </defs>
            </svg>

            {/* Animated QR code container — scale and wobble driven by qrState */}
            <div 
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setQrHovered(true); }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse') setQrHovered(false); }}
              style={{ 
                width: "200px", 
                height: "200px",
                position: "relative",
                cursor: "pointer",
                margin: "0px 0",
                transform: `translate(${qrWobbleX}px, ${qrWobbleY}px) scale(${qrScales[qrState.frame]}) rotate(${qrWobbleRot}deg)`,
                transition: 'none' 
              }}
            >
              
              {/* Background card layer — receives the pencil displacement filter for a sketch-border effect */}
              <div 
                style={{ 
                  position: "absolute",
                  top: 0, left: 0, right: 0, bottom: 0,
                  backgroundColor: "#ffffff",
                  border: "4px solid #5a4a42",
                  borderRadius: "16px",
                  boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
                  filter: "url(#pencil-filter-pc)"
                }} 
              />
              
              {/* QR code image layer — inset from the card edge to stay clear of the sketch border */}
              <div 
                style={{
                  position: "absolute",
                  top: "6px", left: "6px", right: "6px", bottom: "6px",
                  backgroundColor: "#ffffff",
                  borderRadius: "12px",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <img 
                  src="/qrcode.svg" 
                  alt="QR Code St Valentin" 
                  style={{ 
                    width: "100%", 
                    height: "100%", 
                  objectFit: "contain", // Constrains the SVG within its container without cropping
                    transform: 'scale(1.05)' 
                  }} 
                />
              </div>
            </div>
            
          </div>
        </div>
      )}

    </main>
  );
}