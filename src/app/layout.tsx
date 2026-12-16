import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import { Navbar } from '@/components/navbar';
import { AppFooter } from '@/components/footer';
import { AppShell } from '@/components/app-shell';
import { QAController } from '@/components/qa-controller';
import { DemoDataState } from '@/components/demo-data-state';
import { assertRuntimeEnvironmentGuard } from '@/lib/server/crypto';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-be-vietnam-pro',
});

export const metadata: Metadata = {
  title: 'MINDX LEARN — Hệ thống Học tập và Quản lý Lớp học',
  description: 'Nền tảng Quản lý Lớp học & Học tập 14 Buổi MINDX LEARN',
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  assertRuntimeEnvironmentGuard(process.env);
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className={`${beVietnamPro.className} min-h-screen bg-[#EEF2F6] text-[#0F172A] antialiased`}>
        <StoreProvider>
          <AppShell>
            <Navbar />
            <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
              <DemoDataState>{children}</DemoDataState>
            </main>
            <AppFooter />
          </AppShell>
          <QAController />
        </StoreProvider>
      </body>
    </html>
  );
}
