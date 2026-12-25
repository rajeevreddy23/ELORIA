import { notFound } from 'next/navigation';
import Render from './Render';
export const dynamic = 'force-dynamic';
/** Development only: draws one model on a clear background so tests/stills.mjs can save the 2D fallback pictures. */
export default function Page() { if (process.env.NODE_ENV === 'production') notFound(); return <Render />; }
