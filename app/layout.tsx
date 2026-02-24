import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Stellar Ramp Simulator',
  description:
    'Animated simulation comparing Traditional (USDC) vs Optimized (CETES) on/off-ramp economics on Stellar',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
