import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '운행일지 검증 시스템 - COSMAX',
  description: '운행일지와 전자영수증을 자동 대조하는 회계 검증 도구',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
