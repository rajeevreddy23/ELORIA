import { Footer } from '@/components/Footer';
export default function SiteLayout({ children }: { children: React.ReactNode }) { return <><main id="main" tabIndex={-1} className="min-h-[80svh] outline-none">{children}</main><Footer /></>; }
