import type { Metadata } from 'next';
import { AuthPage } from '@/components/AuthPage';
export const metadata: Metadata = { title: 'Create an account' };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) { return <AuthPage mode="register" next={(await searchParams).next} />; }
