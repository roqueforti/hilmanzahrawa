import './globals.css';
import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Hilman Zahrawa — Freelance Full-Stack Developer | Enterprise & AI Web Applications',
  description: 'Freelance Full-Stack Developer building Next.js and Laravel web applications, enterprise HRIS & internal systems, dashboards, and AI-powered solutions for international clients, startups, and agencies.',
  keywords: [
    'Freelance Full-Stack Developer',
    'Next.js Developer',
    'Laravel Developer',
    'Enterprise Web Application Development',
    'AI Application Development',
    'Dashboard Development',
    'Remote Software Developer',
    'Hilman Zahrawa',
  ],
  openGraph: {
    title: 'Hilman Zahrawa — Freelance Full-Stack Developer | Business & AI Solutions',
    description: 'Independent Full-Stack Developer helping international clients, startups, and agencies build web applications, enterprise internal tools, dashboards, and AI-powered systems.',
    url: 'https://hilmanzahrawa.vercel.app',
    siteName: 'Hilman Zahrawa Portfolio',
    type: 'website',
    locale: 'en_US',
    images: [
      {
        url: 'https://hilmanzahrawa.vercel.app/profilephoto_bust.png',
        width: 1200,
        height: 630,
        alt: 'Hilman Zahrawa — Freelance Full-Stack Developer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hilman Zahrawa — Freelance Full-Stack Developer | Business & AI Solutions',
    description: 'Full-stack web applications, enterprise systems, dashboards, and AI-powered tools built from concept to deployment.',
    images: ['https://hilmanzahrawa.vercel.app/profilephoto_bust.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={plusJakartaSans.variable}>
      <head>
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" 
          rel="stylesheet" 
        />
      </head>
      <body className={plusJakartaSans.className}>
        {children}
      </body>
    </html>
  );
}
