import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SQL-01 | Natural Language SQLite Query Builder',
  description: 'Ask your SQLite database questions in plain English with AI-driven, read-only SQL generation and strict safety checks.',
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
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 font-sans min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
