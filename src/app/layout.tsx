import type { Metadata, Viewport } from "next";
import { Indie_Flower } from "next/font/google"; 
import ScrollAndLock from "@/components/ScrollAndLock";
import "./globals.css";

const handwritten = Indie_Flower({ 
  weight: "400",
  subsets: ["latin"],
  display: "swap", 
});


export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  // Disabled: would allow rendering under browser chrome bars, but caused layout inconsistencies
  //viewportFit: "cover", 
  // Prevents the layout from reflowing when the virtual keyboard or browser bars appear/disappear
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  title: "Pour ma Valentine",

  // Open Graph metadata for link previews on social platforms
  openGraph: {
    title: 'Pour ma Valentine',
    url: 'https://margaux.love',
    images: [
      {
        url: '/flower6.png', 
        width: 672,
        height: 352,
        alt: 'Logo Kako',
      },
    ],
    locale: 'fr_FR',
    type: 'website',
  },
};

/**
 * Root layout applied to every page in the application. Registers the
 * handwritten font, applies global base classes, and mounts the scroll-lock
 * component that snaps and holds the viewport position on mobile.
 *
 * Args:
 *   children: The active page or nested layout to render inside the body.
 *
 * Returns:
 *   An HTML document shell with the configured font, baseline styles,
 *   scroll management, and page content.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${handwritten.className} antialiased text-ink`}>
        {/* Headless scroll manager — snaps to a fixed offset and blocks touch scroll */}
        <ScrollAndLock pixels={50} />
        {children}
      </body>
    </html>
  );
}