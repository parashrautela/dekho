import { Inter_Tight } from 'next/font/google';
import './globals.css';

const font = Inter_Tight({ subsets: ['latin'], variable: '--font' });

export const metadata = { title: 'Dekho', description: 'See your pieces before you pay in full.' };

export default function Layout({ children }) {
  return (
    <html lang="en" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
