import type { Metadata } from 'next';
import './radar.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Personal Job Radar — Private Job Intelligence',
  description: 'Private international freelance and remote job intelligence platform for Hilman Zahrawa.',
  robots: { index: false, follow: false },
};

export default function RadarLayout({ children }: { children: React.ReactNode }) {
  return <div className="radar-root min-h-screen bg-slate-50 text-slate-900">{children}</div>;
}
