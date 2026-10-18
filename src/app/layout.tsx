import type { Metadata } from 'next';
import './globals.css';

import Providers from '@/components/Providers';

export const metadata: Metadata = {
  title: 'Proship - Digital Shipping & Autonomous AI Logistics Platform',
  description:
    'Platform ekspedisi digital multi-kurir on-demand dengan estimasi berat cerdas tanpa timbangan, verifikasi timbangan HUB, dan Autonomous AI Complaint Handling.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-[#f8f9ff] text-[#0b1c30]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
