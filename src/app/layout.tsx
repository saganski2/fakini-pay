import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata: Metadata = {
  title: 'Fakini Pay - Dashboard de Adquirência',
  description: 'Sistema de gestão de adquirência e pagamentos Fakini Pay',
  keywords: ['pagamentos', 'adquirência', 'fintech', 'POS', 'cartões'],
  authors: [{ name: 'Fakini Pay' }],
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
    <html lang="pt-BR">
      <body className="min-h-screen bg-fakini-black">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1E1E1E',
              color: '#fff',
              border: '1px solid #2A2A2A',
            },
            success: {
              iconTheme: {
                primary: '#00D4FF',
                secondary: '#0A0A0A',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#0A0A0A',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
