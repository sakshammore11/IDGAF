import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IDGAF — The 60 Minute Reset | One Hour To Feel Free Again",
  description: "A life-changing one-hour guided digital experience that helps you release stress, overthinking, fear, and emotional heaviness. Drop pressure. Drop noise. Keep your power.",
  keywords: "mental reset, stress relief, mindfulness, anxiety relief, emotional wellness, calm, meditation, IDGAF",
  openGraph: {
    title: "IDGAF — The 60 Minute Reset",
    description: "One Hour To Feel Free Again. Drop pressure. Drop noise. Keep your power.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
