import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Motion } from '@/components/Motion';
import { Header } from '@/components/Header';
import { getUser } from '@/lib/auth';
import { siteUrl } from '@/lib/mail';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()), title: { default: 'ÉLORIA Beauty Lounge', template: '%s | ÉLORIA Beauty Lounge' },
  description: 'Skincare, makeup, hair, nails and bridal beauty. Try a look, meet the team and book an appointment online.',
  openGraph: { type: 'website', siteName: 'ÉLORIA Beauty Lounge', images: ['/photos/bride-gold.jpg'] },
};
export const viewport: Viewport = { themeColor: '#fcf8f5' };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const u = await getUser();
  return <html lang="en-IN" suppressHydrationWarning><body><a href="#main" className="skip btn btn-sm">Skip to content</a><Motion><Header user={u && { name: u.name, role: u.role }} />{children}</Motion></body></html>;
}
