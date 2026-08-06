import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'مسارك — لوحة البيانات',
  description: 'Backend لمنصة مسارك المهنية',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap" rel="stylesheet"/>
      </head>
      <body style={{ margin: 0, fontFamily: 'Cairo, sans-serif', background: '#f8fafc', direction: 'rtl' }}>
        {children}
      </body>
    </html>
  );
}
