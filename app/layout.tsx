import type { Metadata, Viewport } from 'next';
import { Bodoni_Moda, Instrument_Sans } from 'next/font/google';
import './globals.css';

const serif = Bodoni_Moda({ subsets: ['latin'], variable: '--serif', style: ['normal', 'italic'] });
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--sans' });

export const metadata: Metadata = {
  title: 'Nom de la marque – Styliste, Bénin',
  description: 'Création vestimentaire sur mesure et collections. [À valider avec le styliste]',
};
export const viewport: Viewport = { viewportFit: 'cover', themeColor: '#11123a' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}