import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ToastContainer } from '@/components/ui/Toast';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Acicalados - Sistema de Asistencia',
  description: 'Sistema de control de asistencia para Spa y Barbería Acicalados',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="antialiased min-h-screen bg-[#12090f]">
        {children}
        <ToastContainer />
      </body>
    </html>
  );
}
