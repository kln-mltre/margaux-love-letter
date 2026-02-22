# Pour ma Valentine

An interactive and narrative digital experience designed for Valentine's Day. The project is hosted and live at [margaux.love](https://margaux.love).

This project was specifically designed and optimized exclusively for mobile devices to ensure the best tactile immersion (opening the envelope, reading the letter). Users accessing the site from a desktop browser are greeted with a redirection screen inviting them to scan a QR code to switch to their smartphone.

## Screenshots

### Mobile Experience (Native)
<div style="display: flex; gap: 10px;">
  <img src="assets/vletter1.png" alt="Closed envelope" width="250"/>
  <img src="assets/vletter2.png" alt="Opened letter and choices" width="250"/>
  <img src="assets/vletter3.png" alt="Validation animation" width="250"/>
</div>

### Desktop Fallback (Redirection)
<img src="assets/vletter4.png" alt="Redirection QR Code" width="600"/>

## Features

- **"Hand-drawn" Art Direction:** Stop-motion animations (intentional low framerate and wobble) to simulate an interactive sketchbook.
- **Dynamic SVG Rendering:** Real-time SVG displacement filters (`feTurbulence`, `feDisplacementMap`) to create textured "pencil-drawn" borders.
- **Custom Typewriter Component:** Asynchronous typing effect with individual micro-jitters on each character.
- **Environment Management:** Strict screen size detection (Next.js Hydration-safe) to cleanly separate the mobile experience from the desktop fallback.
- **Scroll Lock:** Headless scroll management blocking native browser bounce and scroll behaviors to provide a native app-like feel.

## Tech Stack

- Next.js (App Router)
- React
- Tailwind CSS
- Framer Motion