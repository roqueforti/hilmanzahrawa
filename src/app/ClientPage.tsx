'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowUpRight, 
  ExternalLink, 
  CheckCircle2, 
  Mail, 
  MessageCircle, 
  Linkedin, 
  Github, 
  X, 
  Menu, 
  TrendingUp, 
  Calendar, 
  Star, 
  Users, 
  Sliders, 
  Smartphone, 
  Layers, 
  Award,
  Trophy,
  GraduationCap, 
  Briefcase, 
  Code2,
  Palette,
  Shield,
  Workflow,
  Compass, 
  Check, 
  BookOpen,
  Sparkles,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Play,
  Maximize2,
  Eye,
  Globe,
  Anchor,
  HeartHandshake,
  Sprout,
  Shirt,
  Zap,
  RotateCw,
  Landmark
} from 'lucide-react';
import { fallbackPortfolioData } from '@/lib/supabase';
const CircularCarousel = dynamic(() => import('@/components/CircularCarousel'), { ssr: false });
const FlipCard = dynamic(() => import('@/components/FlipCard'), { ssr: false });
const OrbitImages = dynamic(() => import('@/components/OrbitImages'), { ssr: false });
const CardNav = dynamic(() => import('@/components/CardNav'), { ssr: false });

function getYoutubeEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0&playsinline=1` : null;
}

function getTechIcon(name: string) {
  const norm = name.trim().toLowerCase();

  // Next.js
  if (norm.includes('next')) {
    return (
      <svg viewBox="0 0 180 180" width="16" height="16" fill="none">
        <circle cx="90" cy="90" r="90" fill="#000000" />
        <path d="M149.508 157.438L69.1432 54H54V125.97H66.0827V69.3789L139.999 164.848C143.344 162.593 146.526 160.113 149.508 157.438Z" fill="url(#paint0_linear_next)" />
        <rect x="115" y="54" width="12" height="72" fill="url(#paint1_linear_next)" />
        <defs>
          <linearGradient id="paint0_linear_next" x1="109" y1="116.5" x2="144.5" y2="160.5" gradientUnits="userSpaceOnUse">
            <stop stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="paint1_linear_next" x1="121" y1="54" x2="120.799" y2="106.875" gradientUnits="userSpaceOnUse">
            <stop stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  // TypeScript
  if (norm.includes('typescript') || norm === 'ts') {
    return (
      <svg viewBox="0 0 256 256" width="16" height="16">
        <rect width="256" height="256" rx="40" fill="#3178C6" />
        <path d="M150.7 159.2c4.8 7.7 12 12.3 21.6 12.3 9 0 14.6-4.6 14.6-11 0-7.3-5.8-10-16.2-14.5l-5.6-2.4c-16.1-6.8-26.8-15.4-26.8-33.8 0-17.5 13.5-30.8 34.6-30.8 15.3 0 26.4 5.7 33.6 17.7l-13.8 8.9c-4-6.8-9.3-9.5-19.8-9.5-8.5 0-13.4 4.5-13.4 10.3 0 6.6 5.3 9.3 15.6 13.8l5.6 2.4c18.5 7.9 27.6 16.9 27.6 34.8 0 19.9-15.1 32.2-36.4 32.2-20.2 0-33.3-9.9-39.7-22.6l14.2-9zM80.2 89.2h63.7v16.2H113v83.4H90.9v-83.4H80.2V89.2z" fill="#ffffff" />
      </svg>
    );
  }

  // Supabase
  if (norm.includes('supabase')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
        <path d="M13.35 2.5L3.6 14.25c-.35.42-.05 1.05.5 1.05h7.15l-1.5 6.7c-.12.56.55.94.94.52l9.75-11.75c.35-.42.05-1.05-.5-1.05h-7.15l1.5-6.7c.12-.56-.55-.94-.94-.52z" fill="#3ECF8E" />
      </svg>
    );
  }

  // Tailwind / TailwindCSS
  if (norm.includes('tailwind')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="#38BDF8">
        <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.336 6.182 14.975 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.336 13.382 8.975 12 6.001 12z" />
      </svg>
    );
  }

  // Figma
  if (norm.includes('figma')) {
    return (
      <svg viewBox="0 0 38 57" width="12" height="16" fill="none">
        <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE" />
        <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83" />
        <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#FF7262" />
        <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E" />
        <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF" />
      </svg>
    );
  }

  // React
  if (norm.includes('react')) {
    return (
      <svg viewBox="-11.5 -10.23174 23 20.46348" width="16" height="16" fill="none">
        <circle cx="0" cy="0" r="2.05" fill="#61DAFB"/>
        <g stroke="#61DAFB" strokeWidth="1" fill="none">
          <ellipse rx="11" ry="4.2"/>
          <ellipse rx="11" ry="4.2" transform="rotate(60)"/>
          <ellipse rx="11" ry="4.2" transform="rotate(120)"/>
        </g>
      </svg>
    );
  }

  // Laravel
  if (norm.includes('laravel')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="#FF2D20">
        <path d="M21.2 5.5l-8.6-5c-.4-.2-.8-.2-1.2 0l-8.6 5c-.5.3-.8.8-.8 1.4v10.2c0 .6.3 1.1.8 1.4l8.6 5c.2.1.4.2.6.2.2 0 .4-.1.6-.2l8.6-5c.5-.3.8-.8.8-1.4V6.9c0-.6-.3-1.1-.8-1.4zm-9.2 15.3l-7-4.1V8.5l7 4.1v8.2zm1-9.4L6.1 7.3l6.9-4 6.9 4-6.9 4.1zm7 5.3l-7 4.1v-8.2l7-4.1v8.2z" />
      </svg>
    );
  }

  // MySQL / Database
  if (norm.includes('mysql') || norm.includes('sql') || norm.includes('database')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="#00758F">
        <path d="M12 3c-4.97 0-9 1.34-9 3v12c0 1.66 4.03 3 9 3s9-1.34 9-3V6c0-1.66-4.03-3-9-3zm0 2c4.32 0 7 1.06 7 1.5S16.32 8 12 8s-7-1.06-7-1.5S7.68 5 12 5zm-7 4.72c1.78.78 4.29 1.28 7 1.28s5.22-.5 7-1.28V12c0 .44-2.68 1.5-7 1.5s-7-1.06-7-1.5V9.72zm0 5c1.78.78 4.29 1.28 7 1.28s5.22-.5 7-1.28V18c0 .44-2.68 1.5-7 1.5s-7-1.06-7-1.5v-3.28z" />
      </svg>
    );
  }

  // Bootstrap
  if (norm.includes('bootstrap')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
        <rect width="24" height="24" rx="5" fill="#7952B3" />
        <path d="M8 6h4.5c1.4 0 2.5.3 3.2 1 .7.7 1.1 1.6 1.1 2.7 0 .8-.2 1.5-.7 2-.5.5-1.1.9-1.9 1 1 .2 1.8.6 2.4 1.2.6.7.9 1.5.9 2.6 0 1.2-.4 2.2-1.2 3-.8.7-2 1.1-3.6 1.1H8V6zm2.2 6.2h2.2c.8 0 1.4-.2 1.8-.6.4-.4.6-.9.6-1.5 0-.6-.2-1.1-.6-1.5-.4-.4-1-.6-1.8-.6h-2.2v4.2zm0 6.4h2.5c.9 0 1.6-.2 2.1-.7.5-.4.7-1 .7-1.8 0-.7-.2-1.3-.7-1.7-.5-.4-1.2-.7-2.1-.7h-2.5v4.9z" fill="#ffffff" />
      </svg>
    );
  }

  // PHP
  if (norm.includes('php')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
        <rect width="24" height="24" rx="12" fill="#777BB4" />
        <path d="M5.5 14.5l.8-4.5h2.4c.8 0 1.4.2 1.7.5.3.3.4.8.3 1.4-.1.7-.4 1.3-.9 1.7-.5.4-1.2.6-2 .6h-.8l-.5 2.7H5.5zm1.7-2.3h.8c.4 0 .7-.1.9-.3.2-.2.4-.5.4-.9 0-.3-.1-.5-.2-.7-.1-.1-.4-.2-.7-.2h-.8l-.4 2.1zm5.2 2.3l1.3-7h1.4l-.5 2.7h.8c.8 0 1.4.2 1.7.5.3.3.4.8.3 1.4-.1.7-.4 1.3-.9 1.7-.5.4-1.2.6-2 .6h-2.1zm1.7-2.3h.8c.4 0 .7-.1.9-.3.2-.2.4-.5.4-.9 0-.3-.1-.5-.2-.7-.1-.1-.4-.2-.7-.2h-.8l-.4 2.1z" fill="#ffffff" />
      </svg>
    );
  }

  // Livewire
  if (norm.includes('livewire')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="#FB70A9">
        <path d="m13.4 2.1-9 12.2c-.3.4 0 1 .5 1h6.6l-1.9 6.6c-.2.6.5 1 .9.6l9.6-12.8c.3-.4 0-1-.5-1H13l1.5-6c.2-.5-.5-1-.9-.6z" />
      </svg>
    );
  }

  // Accessibility / WCAG
  if (norm.includes('access') || norm.includes('wcag') || norm.includes('a11y')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#0284c7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="4" r="2" />
        <path d="m5 9 7 2 7-2" />
        <path d="M12 11v11" />
        <path d="m8 22 4-7 4 7" />
      </svg>
    );
  }

  // REST APIs / API
  if (norm.includes('api') || norm.includes('rest')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#10b981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    );
  }

  // Adobe Premiere
  if (norm.includes('premiere')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
        <rect width="24" height="24" rx="5" fill="#00005B" />
        <text x="12" y="16.5" fill="#EA77FF" fontSize="11" fontWeight="800" fontFamily="sans-serif" textAnchor="middle">Pr</text>
      </svg>
    );
  }

  // Adobe After Effects
  if (norm.includes('after effect') || norm.includes('effects')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
        <rect width="24" height="24" rx="5" fill="#00005B" />
        <text x="12" y="16.5" fill="#9999FF" fontSize="11" fontWeight="800" fontFamily="sans-serif" textAnchor="middle">Ae</text>
      </svg>
    );
  }

  // Film Direction / Cinematography / Video / Production / VFX
  if (norm.includes('film') || norm.includes('direct') || norm.includes('cinema') || norm.includes('screenplay') || norm.includes('video') || norm.includes('vfx') || norm.includes('production')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#e11d48" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <path d="m3 9 2.44-6" />
        <path d="m9 9 2.44-6" />
        <path d="m15 9 2.44-6" />
        <path d="m21 9-2.44-6" />
      </svg>
    );
  }

  // Sound / Audio
  if (norm.includes('sound') || norm.includes('audio') || norm.includes('mixing')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 10v4" /><path d="M7 6v12" /><path d="M11 3v18" /><path d="M15 8v8" /><path d="M19 11v2" />
      </svg>
    );
  }

  // Color Grading
  if (norm.includes('color') || norm.includes('grading')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
        <circle cx="12" cy="12" r="9" stroke="#ec4899" strokeWidth="2.2" />
        <path d="M12 3a9 9 0 0 1 0 18Z" fill="#ec4899" opacity="0.4" />
      </svg>
    );
  }

  // Design System / Creative Direction
  if (norm.includes('design system') || norm.includes('micro') || norm.includes('creative')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#8b5cf6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      </svg>
    );
  }

  // Responsive / Mobile-First UI
  if (norm.includes('responsive') || norm.includes('mobile')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#6366f1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="16" height="12" x="2" y="3" rx="2" />
        <path d="M8 19h8" /><path d="M12 15v4" />
      </svg>
    );
  }

  // Dashboard
  if (norm.includes('dash')) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#0ea5e9" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="7" height="9" x="3" y="3" rx="1" />
        <rect width="7" height="5" x="14" y="3" rx="1" />
        <rect width="7" height="9" x="14" y="12" rx="1" />
        <rect width="7" height="5" x="3" y="16" rx="1" />
      </svg>
    );
  }

  // Fallback Code Tag
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

import MediumArticles from '@/components/MediumArticles';

// Code-split heavy 3D WebGL canvases to keep initial page bundle ultra-light and fast
const SkyWaves3D = dynamic(() => import('@/components/SkyWaves3D'), { 
  ssr: false, 
  loading: () => null 
});

const BlueMoonPetals = dynamic(() => import('@/components/BlueMoonPetals'), { 
  ssr: false, 
  loading: () => null 
});

interface ClientPageProps {
  initialData?: any;
}

export default function ClientPage({ initialData }: ClientPageProps) {
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [expandedProject, setExpandedProject] = useState<any | null>(null);
  const [expandedAnchorId, setExpandedAnchorId] = useState<string | null>(null);
  const [expandedImageIndex, setExpandedImageIndex] = useState<number>(0);
  const [portfolioTrack, setPortfolioTrack] = useState<'it' | 'art' | 'all'>('it');
  const [galleryFilter, setGalleryFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [activeModalImageIndex, setActiveModalImageIndex] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [processHovered, setProcessHovered] = useState(false);
  const [hoveredProcessCard, setHoveredProcessCard] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.innerWidth <= 900 : false);
  const [isExpandedMediaLoading, setIsExpandedMediaLoading] = useState<boolean>(true);
  const [isModalMediaLoading, setIsModalMediaLoading] = useState<boolean>(true);
  const [isExpandedScrollable, setIsExpandedScrollable] = useState<boolean>(false);
  const [hasExpandedScrolled, setHasExpandedScrolled] = useState<boolean>(false);
  const expandedScrollRef = useRef<HTMLDivElement>(null);

  const [isModalScrollable, setIsModalScrollable] = useState<boolean>(false);
  const [hasModalScrolled, setHasModalScrolled] = useState<boolean>(false);
  const modalScrollRef = useRef<HTMLDivElement>(null);

  const [selectedExpId, setSelectedExpId] = useState<string | null>("exp-pal");
  const [expCategoryFilter, setExpCategoryFilter] = useState<string>("all");
  const [cardTilt, setCardTilt] = useState({ x: 0, y: 0, glowX: 50, glowY: 50 });
  const [activeAwardId, setActiveAwardId] = useState<number | null>(0);
  const [awardsCategoryFilter, setAwardsCategoryFilter] = useState<string>("all");

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 900);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  React.useEffect(() => {
    setIsExpandedMediaLoading(true);
    const timer = setTimeout(() => {
      setIsExpandedMediaLoading(false);
    }, 4500);
    return () => clearTimeout(timer);
  }, [expandedProject?.id, expandedProject?.slug, expandedImageIndex]);

  React.useEffect(() => {
    if (expandedScrollRef.current) {
      expandedScrollRef.current.scrollTop = 0;
      setHasExpandedScrolled(false);
      const timer = setTimeout(() => {
        if (expandedScrollRef.current) {
          setIsExpandedScrollable(
            expandedScrollRef.current.scrollHeight > expandedScrollRef.current.clientHeight + 25
          );
        }
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [expandedProject?.id, expandedProject?.slug, expandedImageIndex]);

  const handleExpandedImageLoad = () => {
    setIsExpandedMediaLoading(false);
    if (expandedScrollRef.current) {
      setIsExpandedScrollable(
        expandedScrollRef.current.scrollHeight > expandedScrollRef.current.clientHeight + 25
      );
    }
  };

  const handleExpandedScroll = () => {
    if (expandedScrollRef.current) {
      setHasExpandedScrolled(expandedScrollRef.current.scrollTop > 40);
    }
  };

  React.useEffect(() => {
    if (selectedProject) {
      setIsModalMediaLoading(true);
      const timer = setTimeout(() => {
        setIsModalMediaLoading(false);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [selectedProject?.id, selectedProject?.slug, activeModalImageIndex]);

  React.useEffect(() => {
    if (modalScrollRef.current) {
      modalScrollRef.current.scrollTop = 0;
      setHasModalScrolled(false);
      const timer = setTimeout(() => {
        if (modalScrollRef.current) {
          setIsModalScrollable(
            modalScrollRef.current.scrollHeight > modalScrollRef.current.clientHeight + 25
          );
        }
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [selectedProject?.id, selectedProject?.slug, activeModalImageIndex]);

  const handleModalImageLoad = () => {
    setIsModalMediaLoading(false);
    if (modalScrollRef.current) {
      setIsModalScrollable(
        modalScrollRef.current.scrollHeight > modalScrollRef.current.clientHeight + 25
      );
    }
  };

  const handleModalScroll = () => {
    if (modalScrollRef.current) {
      setHasModalScrolled(modalScrollRef.current.scrollTop > 40);
    }
  };

  React.useEffect(() => {
    setCurrentPage(1);
    setExpandedProject(null);
    setExpandedAnchorId(null);
  }, [galleryFilter, portfolioTrack]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    setExpandedProject(null);
    setExpandedAnchorId(null);
    const workElem = document.getElementById('work');
    if (workElem) {
      workElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const bio = initialData?.bio || {};
  const rawName = bio?.name || "Hilman Zahrawa";
  const name = rawName === rawName.toUpperCase() && rawName.length > 3
    ? rawName.split(' ').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')
    : rawName;
  const headline = bio?.headline || "Full-Stack Developer | Business-Oriented Digital Solutions | AI-Powered Applications";
  const email = bio?.email || "budiarto3788@gmail.com";
  const whatsapp = bio?.whatsapp || "6285806003234";
  const location = bio?.location || "Malang, Indonesia (Available for Remote Work Worldwide)";
  const about = bio?.about || "Full-Stack Developer experienced in building web applications, enterprise HRIS and internal business tools, data dashboards, and AI-powered systems. At PT PAL Indonesia (Persero), I work on Human Capital Management and HRIS platforms—collaborating with stakeholders to turn operational requirements into maintainable production software using Next.js, Laravel, TypeScript, SQL, and Python.";
  const mediumUsername = bio?.mediumUsername || bio?.medium_username || "hilmanzahrawa";

  // Authentic Hilman Zahrawa Projects with full gallery screenshots
  const showcaseWorks = (initialData?.projects && initialData.projects.length > 0)
    ? initialData.projects
    : fallbackPortfolioData.projects;

  // Split projects cleanly between IT & Software and Art & Creative Media
  const isArtProject = (work: any) => {
    return (
      work.categoryTab === 'creative' ||
      work.role?.toLowerCase().includes('director') ||
      work.role?.toLowerCase().includes('editor') ||
      work.role?.toLowerCase().includes('cinematographer') ||
      work.title?.toLowerCase().includes('nevasca') ||
      work.title?.toLowerCase().includes('altruism') ||
      work.title?.toLowerCase().includes('kos atos') ||
      work.slug?.includes('nevasca') ||
      work.slug?.includes('kos-atos') ||
      Boolean(work.videoUrl)
    );
  };

  const itWorks = React.useMemo(() => showcaseWorks.filter((p: any) => !isArtProject(p)), [showcaseWorks]);
  const artWorks = React.useMemo(() => showcaseWorks.filter((p: any) => isArtProject(p)), [showcaseWorks]);

  const trackFilteredWorks = React.useMemo(() => {
    if (portfolioTrack === 'it') return itWorks;
    if (portfolioTrack === 'art') return artWorks;
    return showcaseWorks;
  }, [portfolioTrack, itWorks, artWorks, showcaseWorks]);

  const galleryCategories = React.useMemo(() => {
    if (portfolioTrack === 'it') {
      return [
        { id: 'all', label: 'All IT Projects', count: itWorks.length },
        { 
          id: 'web', 
          label: 'Web Apps & AI', 
          count: itWorks.filter((p: any) => p.categoryTab === 'web' || p.slug === 'certimatch' || p.slug === 'brewtech' || p.slug === 'duasisi-pos' || p.slug === 'hayday-daku-cello' || p.slug === 'polinema-creative-center').length 
        },
        { 
          id: 'govtech', 
          label: 'Enterprise & GovTech', 
          count: itWorks.filter((p: any) => p.slug === 'persuratan-pal' || p.slug === 'lsp-pal' || p.slug === 'learning-development-system' || p.slug === 'hca-pal' || p.slug === 'internship-pal' || p.slug === 'disnakertrans-jatim').length 
        },
        { 
          id: 'ui', 
          label: 'UI/UX & Portals', 
          count: itWorks.filter((p: any) => p.categoryTab === 'ui' || p.slug === 'profile-plus' || p.slug === 'jayatrans' || p.slug === 'among-rasa' || p.slug === 'pos-paud-teratai').length 
        }
      ];
    }
    if (portfolioTrack === 'art') {
      return [
        { id: 'all', label: 'All Art & Media', count: artWorks.length },
        { 
          id: 'series', 
          label: 'Web Series & Drama', 
          count: artWorks.filter((p: any) => p.slug?.includes('nevasca') && !p.slug?.includes('teaser')).length 
        },
        { 
          id: 'music-video', 
          label: 'Music Videos & Trailers', 
          count: artWorks.filter((p: any) => p.slug?.includes('kos-atos') || p.slug?.includes('teaser')).length 
        }
      ];
    }
    return [
      { id: 'all', label: 'All Projects', count: showcaseWorks.length },
      { 
        id: 'web', 
        label: 'Web Apps & SaaS', 
        count: showcaseWorks.filter((p: any) => p.categoryTab === 'web' || p.slug === 'brewtech' || p.slug === 'polinema-creative-center' || p.role?.toLowerCase().includes('fullstack') || p.role?.toLowerCase().includes('developer')).length 
      },
      { 
        id: 'ui', 
        label: 'UI/UX Design', 
        count: showcaseWorks.filter((p: any) => p.categoryTab === 'ui' || p.role?.toLowerCase().includes('designer') || p.slug === 'profile-plus' || p.slug === 'disnakertrans-jatim').length 
      },
      { 
        id: 'landing', 
        label: 'Landing Pages', 
        count: showcaseWorks.filter((p: any) => p.categoryTab === 'landing' || p.title?.toLowerCase().includes('landing') || p.slug === 'among-rasa' || p.slug === 'pos-paud-teratai' || p.slug === 'jayatrans').length 
      },
      { 
        id: 'creative', 
        label: 'Film & Media', 
        count: showcaseWorks.filter((p: any) => isArtProject(p)).length 
      }
    ];
  }, [portfolioTrack, itWorks, artWorks, showcaseWorks]);

  const filteredWorks = React.useMemo(() => {
    return trackFilteredWorks.filter((work: any) => {
      if (galleryFilter === 'all') return true;
      if (portfolioTrack === 'it') {
        if (galleryFilter === 'web') {
          return work.categoryTab === 'web' || work.slug === 'certimatch' || work.slug === 'brewtech' || work.slug === 'duasisi-pos' || work.slug === 'hayday-daku-cello' || work.slug === 'polinema-creative-center';
        }
        if (galleryFilter === 'govtech') {
          return work.slug === 'persuratan-pal' || work.slug === 'lsp-pal' || work.slug === 'learning-development-system' || work.slug === 'hca-pal' || work.slug === 'internship-pal' || work.slug === 'disnakertrans-jatim';
        }
        if (galleryFilter === 'ui') {
          return work.categoryTab === 'ui' || work.slug === 'profile-plus' || work.slug === 'jayatrans' || work.slug === 'among-rasa' || work.slug === 'pos-paud-teratai';
        }
      }
      if (portfolioTrack === 'art') {
        if (galleryFilter === 'series') {
          return work.slug?.includes('nevasca') && !work.slug?.includes('teaser');
        }
        if (galleryFilter === 'music-video') {
          return work.slug?.includes('kos-atos') || work.slug?.includes('teaser');
        }
      }
      if (galleryFilter === 'web') {
        return work.categoryTab === 'web' || work.slug === 'brewtech' || work.slug === 'polinema-creative-center' || work.role?.toLowerCase().includes('fullstack') || work.role?.toLowerCase().includes('developer');
      }
      if (galleryFilter === 'ui') {
        return work.categoryTab === 'ui' || work.slug === 'profile-plus' || work.slug === 'disnakertrans-jatim' || work.slug === 'jayatrans' || work.role?.toLowerCase().includes('designer');
      }
      if (galleryFilter === 'landing') {
        return work.categoryTab === 'landing' || work.title?.toLowerCase().includes('landing') || work.slug === 'among-rasa' || work.slug === 'pos-paud-teratai' || work.slug === 'jayatrans';
      }
      if (galleryFilter === 'creative') {
        return isArtProject(work);
      }
      return true;
    });
  }, [trackFilteredWorks, galleryFilter, portfolioTrack]);

  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryBudget, setInquiryBudget] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquiryHoneypot, setInquiryHoneypot] = useState('');
  const [inquirySending, setInquirySending] = useState(false);
  const [inquiryResult, setInquiryResult] = useState<{ ok?: boolean; error?: string } | null>(null);

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    setInquirySending(true);
    setInquiryResult(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: inquiryName,
          email: inquiryEmail,
          budget: inquiryBudget || 'Not specified',
          message: inquiryMessage,
          website: inquiryHoneypot,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setInquiryResult({ ok: true });
        setInquiryName('');
        setInquiryEmail('');
        setInquiryBudget('');
        setInquiryMessage('');
      } else {
        setInquiryResult({ error: data.error || 'Unable to send brief.' });
      }
    } catch {
      setInquiryResult({ error: 'Network error. Please try WhatsApp or Email.' });
    } finally {
      setInquirySending(false);
    }
  }

  // Authentic partner & organization affiliations
  const partnerLogos = [
    { name: "PT PAL Indonesia", icon: "⚓" },
    { name: "Mandala Pure Love", icon: "♥" },
    { name: "Innovillage", icon: "✦" },
    { name: "Disnakertrans Jatim", icon: "🏛" },
    { name: "Polinema", icon: "🎓" },
    { name: "SEAL Accelerator", icon: "⚡" },
    { name: "Djarum Beasiswa Plus", icon: "★" },
    { name: "Dicoding Indonesia", icon: "❖" }
  ];

  // Authentic Experiences List
  const experiencesList = (initialData?.experiences && initialData.experiences.length > 0)
    ? initialData.experiences
    : [
        {
          id: "exp-pal",
          company: "PT PAL Indonesia (Persero)",
          role: "HRIS Developer — Human Capital Management Division",
          period: "Apr 2026 — Present",
          description: "Developing and maintaining internal Human Capital Management and HRIS web applications to digitize personnel workflows, correspondence approvals, competency certification, and workforce analytics."
        },
        {
          id: "exp-mandala-dev",
          company: "Mandala Pure Love",
          role: "Web Developer",
          period: "Dec 2025 — Apr 2026",
          description: "Contributed to the BrewTech web platform under the Innovillage program, handling requirements analysis, frontend and backend development, database structure, and deployment."
        },
        {
          id: "exp-seal",
          company: "Social Economic Accelerator Lab (SEAL)",
          role: "UI/UX Designer",
          period: "Aug 2025 — Dec 2025",
          description: "Designed responsive web interfaces and CMS dashboard layouts for the East Java Manpower and Transmigration Office (Disnakertrans Jatim) and ProFile+ HR Management System."
        },
        {
          id: "exp-mandala-strat",
          company: "Mandala Pure Love",
          role: "Creative Strategist",
          period: "Sept 2025 — Present",
          description: "Coordinated inclusive communication campaigns and partner collaboration for disability empowerment initiatives, including 'The Cup We Share' barista training program with Kafe Among Rasa."
        },
        {
          id: "exp-nzbox",
          company: "NZ Box Smart Laundry",
          role: "Social Media Specialist",
          period: "Feb 2026 — Apr 2026",
          description: "Managed digital campaigns, promotional content, and ad performance tracking for a 24-hour self-service laundry brand."
        },
        {
          id: "exp-hmti-chair",
          company: "HMTI Polinema",
          role: "Chairman",
          period: "Feb 2024 — Feb 2025",
          description: "Led the Information Technology student association, overseeing 11 programs across 5 departments and coordinating cross-campus initiatives."
        },
        {
          id: "exp-hmti-comm",
          company: "HMTI Polinema",
          role: "Organizing Committee",
          period: "Feb 2023 — Feb 2024",
          description: "Coordinated logistics, technical readiness, and schedules for departmental events and student-faculty programs."
        },
        {
          id: "exp-debate",
          company: "IT Dept English Community",
          role: "Debate Mentor",
          period: "Dec 2023 — Feb 2025",
          description: "Coached student debaters in structured argumentation, policy analysis, and British Parliamentary debate."
        }
      ];

  // Authentic Education
  const educationList = (initialData?.education && initialData.education.length > 0)
    ? initialData.education
    : [
        {
          school: "Politeknik Negeri Malang (Polinema)",
          degree: "D4 Sistem Informasi Bisnis (Business Information Systems)",
          period: "2022 — 2026",
          desc: "Specialized in Software Engineering, Enterprise Database Systems, Business Process Modeling, and Web Application Architecture."
        },
        {
          school: "SMA Negeri 1 Malang",
          degree: "Mathematics & Natural Science (MIPA)",
          period: "2019 — 2022",
          desc: "Strong foundation in mathematics, analytical problem solving, and science curriculum."
        }
      ];

  // Authentic Honors & Awards
  const honorsList = (initialData?.honors && initialData.honors.length > 0)
    ? initialData.honors
    : [
        {
          title: "\"Mandala Pure Love\" Most Inspiring Community Empowerment",
          issuer: "Djarum Beasiswa Plus",
          year: "2026",
          desc: "Awarded as the most inspiring community empowerment initiative for 2024/2025."
        },
        {
          title: "Innovillage Top 180 for Brewtech",
          issuer: "Innovillage",
          year: "2026",
          desc: "Selected as one of the top 180 social projects in Indonesia for the BrewTech platform under the Innovillage program."
        },
        {
          title: "2nd Runner Up - IT Poly Debate Cup",
          issuer: "IT Debate Society",
          year: "2024",
          desc: "National level public debating event adhering to the British Parliamentary Debate System format."
        },
        {
          title: "Finalis Desain Poster Infografis - 4C National Competition",
          issuer: "Universitas Brawijaya",
          year: "2024",
          desc: "National design competition hosted by the Faculty of Computer Science at University of Brawijaya."
        },
        {
          title: "2nd Best Novice Team - International I&T Open Debate Competition",
          issuer: "Indonesian Student Association in Taiwan",
          year: "2023",
          desc: "Cross-cultural public debating event drawing participants from across Asia."
        }
      ];

  // Services & Capabilities
  const servicesList = [
    {
      num: "01",
      badge: "WEB APPS",
      title: "Full-Stack Web Development",
      valueProp: "End-to-end web applications built for reliability, speed, and maintainability.",
      desc: "From scoping and database structure to production deployment, I build custom web platforms, customer portals, and SaaS applications tailored to how your business operates.",
      checks: [
        "Custom Web Apps & Customer Portals (Next.js, React, TypeScript)",
        "Backend Business Logic & Role Permissions (Laravel, PHP, Node.js)",
        "Relational Database Design (PostgreSQL, MySQL, Supabase)",
        "Responsive Interfaces for Desktop, Tablet & Mobile"
      ]
    },
    {
      num: "02",
      badge: "ENTERPRISE",
      title: "Enterprise Systems & Internal Tools",
      valueProp: "Custom internal software that replaces manual spreadsheets and fragmented approvals.",
      desc: "I digitize multi-step organizational workflows—such as HR administration, document approvals, certification tracking, and operations—into structured internal systems.",
      checks: [
        "HRIS, Recruitment & Workforce Management Systems",
        "Multi-Tier Approval & Digital Correspondence (E-Office)",
        "Automated PDF, ID Card & Certificate Generation",
        "Built with Laravel, Livewire & SQL Databases"
      ]
    },
    {
      num: "03",
      badge: "AI & NLP",
      title: "AI-Powered Applications",
      valueProp: "Practical AI features integrated directly into your product workflows.",
      desc: "I build document parsing, semantic search, and automated matching tools that help teams process unstructured text and reduce manual review work.",
      checks: [
        "PDF Document Parsing & Text Extraction Pipelines",
        "Semantic Matching with Sentence Transformers",
        "TF-IDF & Cosine Similarity Scoring",
        "Python NLP Services Connected to Web Dashboards"
      ]
    },
    {
      num: "04",
      badge: "ANALYTICS",
      title: "Dashboard & Data Applications",
      valueProp: "Clear reporting tools that turn operational records into decision-ready visibility.",
      desc: "I consolidate scattered operational data across departments into interactive dashboards, KPI tracking views, and exportable management reports.",
      checks: [
        "Executive & Operational Analytics Dashboards",
        "Data Aggregation, Filtering & SQL Reporting",
        "Interactive Visualizations (Chart.js, Power BI, Looker Studio)",
        "Structured Export & Audit-Ready Views"
      ]
    },
    {
      num: "05",
      badge: "INTEGRATION",
      title: "UI Implementation & API Integration",
      valueProp: "Clean frontend interfaces connected reliably to your APIs and external tools.",
      desc: "I translate Figma designs into production interfaces and connect them with REST APIs, webhooks, cloud databases, and messaging or reporting workflows.",
      checks: [
        "Figma to Responsive React / Next.js / Tailwind CSS",
        "REST API Integration & Webhook Automation",
        "Google Apps Script, WhatsApp & Hardware Print Integrations",
        "Clean Component Structure & Cross-Browser Testing"
      ]
    }
  ];

  const skillCategories = [
    {
      title: "Frontend",
      items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "HTML", "CSS"]
    },
    {
      title: "Backend",
      items: ["Laravel", "PHP", "Node.js", "REST API"]
    },
    {
      title: "Database",
      items: ["PostgreSQL", "MySQL", "SQLite", "Supabase", "Prisma"]
    },
    {
      title: "AI & Data",
      items: ["Python", "NLP", "TF-IDF", "Cosine Similarity", "Sentence Transformers", "Power BI", "Looker Studio"]
    }
  ];

  const cardNavItems = [
    {
      label: 'Works',
      description: 'Selected software, AI systems, and creative productions.',
      links: [
        { label: 'Selected Works', href: '#works' },
        { label: 'Web Applications', href: '#works' },
        { label: 'Creative Media', href: '#works' }
      ]
    },
    {
      label: 'About',
      description: 'Background, core services, and how I build.',
      links: [
        { label: 'About Me', href: '#about' },
        { label: 'Core Services', href: '#services' },
        { label: 'Engineering Process', href: '#process' }
      ]
    },
    {
      label: 'Trajectory',
      description: 'Work experience, education, and recognitions.',
      links: [
        { label: 'Career Orbit', href: '#experience' },
        { label: 'Education Pass', href: '#credentials' },
        { label: 'Honors & Grants', href: '#credentials' }
      ]
    },
    {
      label: 'Connect',
      description: 'Writings and direct project inquiries.',
      links: [
        { label: 'Tech Articles', href: '#articles' },
        { label: 'WhatsApp Chat', href: `https://wa.me/${whatsapp}?text=Hi%20Hilman,%20let's%20connect` },
        { label: 'Send Email', href: `mailto:${email}` }
      ]
    }
  ];

  return (
    <div style={{
      background: '#ffffff',
      color: '#0f172a',
      fontFamily: 'var(--font-sans-display)',
      minHeight: '100vh',
      position: 'relative'
    }}>
      {/* 3D Falling Blue Moon Weed Petals (Subtle ambient background) */}
      <BlueMoonPetals />

      {/* =========================================================================
         1. TOP NAVIGATION (CardNav Floating Dock - Accessible Anywhere on Page)
         ========================================================================= */}
      <header className="landing-header" style={{
        position: 'fixed',
        top: isMobile ? '0.45rem' : '0.85rem',
        left: 0,
        right: 0,
        padding: isMobile ? '0 0.75rem' : '0 1.5rem',
        maxWidth: '1380px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 999,
        pointerEvents: 'none'
      }}>
        <div style={{ pointerEvents: 'auto', width: '100%', maxWidth: '980px' }}>
          <CardNav
            logo={
              <span 
                className="editorial-serif-italic landing-logo"
                style={{
                  fontSize: isMobile ? '1.3rem' : '1.6rem',
                  lineHeight: 1,
                  letterSpacing: '-0.02em',
                  fontWeight: 600,
                  color: '#0f172a',
                  whiteSpace: 'nowrap'
                }}
              >
                {name}
              </span>
            }
            logoAlt={name}
            logoHref="#"
            items={cardNavItems}
            onLinkClick={(link) => {
              if (link.label === 'Web Applications') {
                setPortfolioTrack('it');
                setGalleryFilter('all');
                setCurrentPage(1);
              } else if (link.label === 'Creative Media') {
                setPortfolioTrack('art');
                setGalleryFilter('all');
                setCurrentPage(1);
              } else if (link.label === 'Selected Works') {
                setGalleryFilter('all');
                setCurrentPage(1);
              }
            }}
            cta={{
              label: "Let's Talk",
              href: `https://wa.me/${whatsapp}?text=Hi%20Hilman,%20I'd%20like%20to%20discuss%20a%20project`
            }}
            accentColor="#0284c7"
            theme="light"
            surface="glass"
            cardEffect="rise"
            openOn="click"
            maxWidth={980}
          />
        </div>
      </header>

      {/* Main Semantic Page Content (Allows Extensions like Swarm Rebuild to Traversal Cleanly) */}
      <main id="main-content" style={{ width: '100%', position: 'relative' }}>
        {/* =========================================================================
           2. HERO SECTION
           ========================================================================= */}
      <section className="hero-section-wrapper" style={{
        paddingTop: isMobile ? '4.8rem' : '5.8rem'
      }}>
        <div style={{
          maxWidth: '1380px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          position: 'relative',
          zIndex: 10
        }}>
          {/* Top Micro-Kicker: Positioning & Location */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0.45rem',
            fontSize: '0.84rem',
            color: '#475569',
            fontWeight: 600,
            letterSpacing: '0.02em',
            marginBottom: '0.9rem',
            zIndex: 10
          }}>
            <span>Full-Stack Developer · Business-Oriented Digital Solutions · AI-Powered Applications</span>
          </div>

          {/* Hero Main Headline */}
          <h1 className="hero-headline" style={{
            fontSize: 'clamp(2.5rem, 6vw, 4.9rem)',
            fontWeight: 500,
            letterSpacing: '-0.035em',
            lineHeight: 1.02,
            margin: 0,
            zIndex: 10,
            color: '#0f172a',
            maxWidth: '1040px'
          }}>
            Building Digital Products
            <span 
              className="editorial-serif-italic"
              style={{
                display: 'block',
                fontSize: '1.02em',
                fontWeight: 400,
                color: '#0f172a',
                marginTop: '0.12rem',
                letterSpacing: '-0.02em'
              }}
            >
              That Solve Real Business Problems.
            </span>
          </h1>

          {/* Central Hero Stage */}
          <div className="hero-stage-container">
            {/* Radiant Studio Glow Aura */}
            <div 
              style={{
                position: 'absolute',
                top: '42%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 'min(960px, 95vw)',
                height: 'min(580px, 80vw)',
                background: 'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.35) 0%, rgba(125, 211, 252, 0.22) 32%, rgba(186, 230, 253, 0.08) 55%, transparent 72%)',
                filter: 'blur(35px)',
                pointerEvents: 'none',
                zIndex: 1,
                borderRadius: '50%'
              }} 
            />

            {/* Left Flank: Badge at Mid-Height + Avatars at Bottom */}
            <div className="hero-flank-left">
              {/* Available for new opportunities */}
              <motion.div
                className="hero-badge-available"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  padding: '0.65rem 1.35rem',
                  borderRadius: '9999px',
                  background: '#ffffff',
                  border: '1.5px solid #e2e8f0',
                  boxShadow: '0 8px 24px rgba(14, 165, 233, 0.08), 0 2px 6px rgba(0,0,0,0.03)',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: '#0f172a',
                  width: 'fit-content',
                  marginTop: '3.75rem'
                }}
              >
                <span style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#0ea5e9',
                  boxShadow: '0 0 10px #0ea5e9'
                }} />
                <span>Available for Freelance & Contract Work</span>
              </motion.div>

              {/* Bottom: Core Stack & Remote Availability */}
              <motion.div
                className="hero-trusted-avatars"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  {['Next.js', 'Laravel', 'TypeScript'].map((tech, i) => (
                    <div
                      key={tech}
                      title={tech}
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '50%',
                        border: '2px solid #ffffff',
                        background: '#f8fafc',
                        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
                        marginLeft: i === 0 ? 0 : '-8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {getTechIcon(tech)}
                    </div>
                  ))}
                </div>
                <span style={{ fontSize: '0.82rem', color: '#64748b', lineHeight: 1.45, fontWeight: 400 }}>
                  Based in Indonesia · Working remotely with startups, agencies, and teams worldwide.
                </span>
              </motion.div>
            </div>

            {/* Center: Cutout Portrait */}
            <div className="hero-portrait-wrap">
              <img 
                src="/profilephoto_bust.png" 
                alt={`${name} — Freelance Full-Stack Developer`}
                className="hero-portrait-img"
                loading="eager"
              />
            </div>

            {/* Right Flank: Statement + CTAs */}
            <div className="hero-flank-right">
              <motion.p
                className="hero-statement-right"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.15 }}
                style={{
                  fontSize: '0.96rem',
                  lineHeight: 1.55,
                  color: '#334155',
                  fontWeight: 400,
                  margin: 0,
                  maxWidth: '320px',
                  marginTop: '3.75rem'
                }}
              >
                I develop web applications, enterprise systems, and AI-powered solutions from concept to deployment—helping teams turn operational requirements into reliable software.
              </motion.p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
                <motion.a
                  className="hero-cta-btn"
                  href={`https://wa.me/${whatsapp}?text=Hi%20Hilman,%20let's%20work%20together`}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.82rem 1.55rem',
                    borderRadius: '9999px',
                    background: '#0f172a',
                    color: '#ffffff',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.2)',
                    width: 'fit-content'
                  }}
                >
                  Let's Work Together <ArrowUpRight size={16} />
                </motion.a>
                <motion.a
                  href="#works"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.8rem 1.35rem',
                    borderRadius: '9999px',
                    background: '#ffffff',
                    color: '#0f172a',
                    border: '1.5px solid #cbd5e1',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    width: 'fit-content'
                  }}
                >
                  View My Work
                </motion.a>
              </div>
            </div>
          </div>

          {/* Authentic Organizations & Partners Marquee */}
          <div className="hero-marquee-strip" style={{
            width: '100%',
            maxWidth: '1100px',
            margin: '2.5rem auto 0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'nowrap',
            overflowX: 'auto',
            gap: '2.5rem',
            opacity: 0.75,
            zIndex: 10,
            scrollbarWidth: 'none'
          }}>
            {partnerLogos.map((b, i) => (
              <div key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.92rem', fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>
                <span style={{ color: '#0ea5e9', fontSize: '1.05rem' }}>{b.icon}</span>
                <span>{b.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

            {/* =========================================================================
         3. PROJECT SHOWCASE GALLERY (Hilman's Selected Works)
         ========================================================================= */}
      <section id="works" className="works-section" style={{
        padding: isMobile ? '2rem 0.85rem 3.5rem 0.85rem' : '3rem 1.5rem 5.5rem 1.5rem',
        maxWidth: '1380px',
        margin: '0 auto',
        position: 'relative'
      }}>
        {/* Gallery Top Navigation Header (Matching Image 2: "SELECTED WORK" / Location) */}
        <div style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'flex-start' : 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          borderBottom: '1px solid #e2e8f0',
          paddingBottom: '1.25rem',
          marginBottom: '1.75rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <span style={{
              fontSize: '0.82rem',
              fontWeight: 850,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#0f172a'
            }}>
              Selected Work
            </span>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '0.15rem 0.65rem',
              borderRadius: '9999px',
              background: '#f1f5f9',
              color: '#0284c7'
            }}>
              {filteredWorks.length} {filteredWorks.length === 1 ? 'Project' : 'Projects'}
            </span>
          </div>

          <span style={{
            fontSize: '0.78rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#64748b'
          }}>
            {location.split(',')[0]}, ID
          </span>
        </div>

        {/* =========================================================================
           PORTFOLIO TRACK SWITCH (IT vs ART)
           ========================================================================= */}
        <div style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'stretch' : 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '1.75rem',
          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
          padding: isMobile ? '0.85rem' : '0.65rem 1.15rem',
          borderRadius: '18px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
        }}>
          {/* Track Context Indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{
              width: '9px',
              height: '9px',
              borderRadius: '50%',
              background: portfolioTrack === 'it' ? '#0284c7' : (portfolioTrack === 'art' ? '#ec4899' : '#8b5cf6'),
              boxShadow: `0 0 10px ${portfolioTrack === 'it' ? 'rgba(2,132,199,0.7)' : (portfolioTrack === 'art' ? 'rgba(236,72,153,0.7)' : 'rgba(139,92,246,0.7)')}`,
              transition: 'all 0.3s ease'
            }} />
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontSize: '0.86rem',
              fontWeight: 750,
              color: '#0f172a',
              letterSpacing: '-0.01em'
            }}>
              {portfolioTrack === 'it' ? (
                <>
                  <Code2 size={16} strokeWidth={2.2} style={{ color: '#0284c7', flexShrink: 0 }} />
                  <span>IT & Software Engineering</span>
                </>
              ) : portfolioTrack === 'art' ? (
                <>
                  <Palette size={16} strokeWidth={2.2} style={{ color: '#ec4899', flexShrink: 0 }} />
                  <span>Art, Film & Creative Media</span>
                </>
              ) : (
                <>
                  <Layers size={16} strokeWidth={2.2} style={{ color: '#8b5cf6', flexShrink: 0 }} />
                  <span>Complete Portfolio</span>
                </>
              )}
            </div>
          </div>

          {/* Interactive Switch / Segmented Control */}
          <div
            role="tablist"
            aria-label="Filter portfolio by track"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: '#ffffff',
              padding: '0.28rem',
              borderRadius: '9999px',
              border: '1px solid #cbd5e1',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              width: isMobile ? '100%' : 'auto',
              justifyContent: isMobile ? 'space-between' : 'flex-start'
            }}
          >
            {[
              { 
                id: 'it', 
                label: 'IT Projects', 
                count: itWorks.length,
                icon: (isActive: boolean) => (
                  <Code2 size={14} strokeWidth={2.3} style={{ color: isActive ? '#38bdf8' : '#64748b', flexShrink: 0 }} />
                )
              },
              { 
                id: 'art', 
                label: 'Art Projects', 
                count: artWorks.length,
                icon: (isActive: boolean) => (
                  <Palette size={14} strokeWidth={2.3} style={{ color: isActive ? '#f472b6' : '#64748b', flexShrink: 0 }} />
                )
              },
              { 
                id: 'all', 
                label: 'All Works', 
                count: showcaseWorks.length,
                icon: (isActive: boolean) => (
                  <Layers size={14} strokeWidth={2.3} style={{ color: isActive ? '#c084fc' : '#64748b', flexShrink: 0 }} />
                )
              }
            ].map((track) => {
              const isActive = portfolioTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setPortfolioTrack(track.id as any);
                    setGalleryFilter('all');
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    padding: isMobile ? '0.45rem 0.65rem' : '0.45rem 1.05rem',
                    borderRadius: '9999px',
                    fontSize: isMobile ? '0.76rem' : '0.82rem',
                    fontWeight: isActive ? 750 : 550,
                    color: isActive ? '#ffffff' : '#64748b',
                    background: isActive ? '#0f172a' : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.22s ease',
                    boxShadow: isActive ? '0 4px 12px rgba(15,23,42,0.22)' : 'none',
                    flex: isMobile ? 1 : 'initial'
                  }}
                >
                  {track.icon(isActive)}
                  <span>{track.label}</span>
                  <span style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.1rem 0.45rem',
                    borderRadius: '9999px',
                    background: isActive ? 'rgba(255,255,255,0.22)' : '#f1f5f9',
                    color: isActive ? '#ffffff' : '#475569'
                  }}>
                    {track.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Category Filter Pills */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          flexWrap: 'wrap',
          gap: '0.55rem',
          marginBottom: '2.5rem'
        }}>
          {galleryCategories.map((cat) => {
            const isActive = galleryFilter === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setGalleryFilter(cat.id);
                  setExpandedAnchorId(null);
                  setExpandedProject(null);
                }}
                style={{
                  padding: '0.45rem 1.15rem',
                  borderRadius: '9999px',
                  fontSize: '0.82rem',
                  fontWeight: isActive ? 700 : 500,
                  background: isActive ? '#0f172a' : '#ffffff',
                  color: isActive ? '#ffffff' : '#64748b',
                  border: isActive ? '1px solid #0f172a' : '1px solid #e2e8f0',
                  boxShadow: isActive ? '0 4px 12px rgba(15,23,42,0.15)' : 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  transition: 'all 0.2s ease'
                }}
              >
                <span>{cat.label}</span>
                <span style={{
                  fontSize: '0.74rem',
                  padding: '0.1rem 0.5rem',
                  borderRadius: '9999px',
                  background: isActive ? 'rgba(255,255,255,0.25)' : '#f1f5f9',
                  color: isActive ? '#ffffff' : '#0f172a',
                  fontWeight: 700
                }}>
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

{/* =========================================================================
           PROJECT SHOWCASE GALLERY (Matching Ritchie Ollie Architecture)
           - Active view: Expanded project takes span 3 & span 2 at top of grid.
           - Remaining original cards naturally shift into Column 4 and Row 3+.
           - Smooth FLIP position animation on all cards without distortion or blink.
           - Clicking (X) collapses cleanly back to standard 4-column cards.
           ========================================================================= */}
        {(() => {
          const ITEMS_PER_PAGE = 12; // 3 baris x 4 kolom per halaman
          const totalPages = Math.ceil(filteredWorks.length / ITEMS_PER_PAGE);
          const paginatedWorks = filteredWorks.slice(
            (currentPage - 1) * ITEMS_PER_PAGE,
            currentPage * ITEMS_PER_PAGE
          );

          const expandedIdx = expandedProject
            ? paginatedWorks.findIndex((w: any) => 
                (w.id && expandedProject.id && w.id === expandedProject.id) ||
                (w.slug && expandedProject.slug && w.slug === expandedProject.slug) ||
                (w.title && expandedProject.title && w.title === expandedProject.title)
              )
            : -1;
          const expandedWork = expandedIdx !== -1 ? paginatedWorks[expandedIdx] : (
            paginatedWorks.some((w: any) => 
              (w.id && expandedProject?.id && w.id === expandedProject.id) ||
              (w.slug && expandedProject?.slug && w.slug === expandedProject.slug) ||
              (w.title && expandedProject?.title && w.title === expandedProject.title)
            ) ? expandedProject : null
          );
          const remainingWorks = expandedIdx !== -1
            ? [...paginatedWorks.slice(expandedIdx + 1), ...paginatedWorks.slice(0, expandedIdx)]
            : (expandedWork
                ? paginatedWorks.filter((w: any) => 
                    !((w.id && expandedWork.id && w.id === expandedWork.id) ||
                      (w.slug && expandedWork.slug && w.slug === expandedWork.slug) ||
                      (w.title && expandedWork.title && w.title === expandedWork.title))
                  )
                : paginatedWorks);

          const renderExpandedPanel = (work: any) => {
            const screenshotCount = Array.isArray(work.gallery) && work.gallery.length > 0
              ? work.gallery.length
              : (work.image || work.coverImage ? 1 : 0);
            const isVideo = Boolean(work.videoUrl || work.categoryTab === 'creative');
            const youtubeEmbed = getYoutubeEmbedUrl(work.videoUrl);
            const projectGallery: string[] = Array.isArray(work.gallery) && work.gallery.length > 0
              ? work.gallery
              : [work.image || work.coverImage].filter(Boolean);
            const activeScreenshot = projectGallery[expandedImageIndex] || projectGallery[0];

            return (
              <motion.div
                layout
                key="gallery-project-expanded"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
                className="gallery-project-expanded"
                style={{
                  gridColumn: isMobile ? '1 / -1' : undefined,
                  padding: isMobile ? '1rem 0.85rem' : '1.75rem',
                  borderRadius: isMobile ? '20px' : '24px',
                  minWidth: 0,
                  width: '100%',
                  maxWidth: '100%',
                  boxSizing: 'border-box',
                  overflow: 'hidden'
                }}
              >
                <motion.div
                  key={`content-${work.id || work.slug}`}
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="expanded-inner-grid"
                  style={{
                    gridTemplateColumns: isMobile ? '100%' : 'minmax(0, 1.85fr) minmax(0, 1.15fr)',
                    gap: isMobile ? '1.25rem' : '2rem',
                    minWidth: 0,
                    width: '100%',
                    maxWidth: '100%',
                    boxSizing: 'border-box'
                  }}
                >
                  {/* LEFT COLUMN: Media Viewport + Info Row + Screenshots Thumbnails */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                    minWidth: 0,
                    width: '100%',
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                    overflow: 'hidden'
                  }}>
                    {/* Media Viewport (16:9 Aspect Ratio) */}
                    <div style={{
                      width: '100%',
                      aspectRatio: '16 / 9',
                      borderRadius: '16px',
                      overflow: 'hidden',
                      background: '#0f172a',
                      position: 'relative',
                      boxShadow: '0 12px 30px rgba(0,0,0,0.18)'
                    }}>
                      {isVideo && youtubeEmbed ? (
                        <>
                          <div className={`media-skeleton-container ${!isExpandedMediaLoading ? 'is-hidden' : ''}`}>
                            <div className="media-skeleton-wave" />
                            <div className="media-skeleton-badge">
                              <div className="media-skeleton-icon-disc">
                                <Play size={24} style={{ marginLeft: '3px' }} />
                              </div>
                              <div className="media-skeleton-label">Loading Video Player...</div>
                              <div className="media-skeleton-bar-wrap">
                                <div className="media-skeleton-bar-fill" />
                              </div>
                            </div>
                          </div>
                          <iframe
                            key={`yt-${work.id || work.slug}`}
                            src={youtubeEmbed || undefined}
                            title={work.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            referrerPolicy="strict-origin-when-cross-origin"
                            onLoad={() => setIsExpandedMediaLoading(false)}
                            style={{ width: '100%', height: '100%', border: 'none' }}
                          />
                        </>
                      ) : (
                        <>
                          {/* Scrollable Image Track */}
                          <div
                            ref={expandedScrollRef}
                            onScroll={handleExpandedScroll}
                            className="expanded-media-scroll-viewport"
                            style={{
                              width: '100%',
                              height: '100%',
                              overflowY: 'auto',
                              overflowX: 'hidden',
                              WebkitOverflowScrolling: 'touch',
                              overscrollBehaviorY: 'contain',
                              scrollBehavior: 'smooth',
                              touchAction: 'pan-y',
                              position: 'relative'
                            }}
                          >
                            <img
                              key={`img-${activeScreenshot}`}
                              src={activeScreenshot}
                              alt={work.title}
                              onLoad={handleExpandedImageLoad}
                              style={{
                                width: '100%',
                                height: 'auto',
                                minHeight: '100%',
                                display: 'block',
                                objectFit: 'cover',
                                objectPosition: 'top center'
                              }}
                            />
                          </div>

                          {/* Navigation Chevrons if multi-screenshot */}
                          {screenshotCount > 1 && (
                            <>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExpandedImageIndex((prev) => (prev > 0 ? prev - 1 : screenshotCount - 1));
                                }}
                                aria-label="Previous screenshot"
                                style={{
                                  position: 'absolute',
                                  left: isMobile ? '0.5rem' : '0.85rem',
                                  top: '50%',
                                  transform: 'translateY(-50%)',
                                  width: isMobile ? '32px' : '38px',
                                  height: isMobile ? '32px' : '38px',
                                  borderRadius: '50%',
                                  background: 'rgba(15, 23, 42, 0.75)',
                                  backdropFilter: 'blur(8px)',
                                  color: '#ffffff',
                                  border: '1px solid rgba(255,255,255,0.2)',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'all 0.2s',
                                  zIndex: 10
                                }}
                              >
                                <ChevronLeft size={isMobile ? 16 : 20} />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExpandedImageIndex((prev) => (prev < screenshotCount - 1 ? prev + 1 : 0));
                                }}
                                aria-label="Next screenshot"
                                style={{
                                  position: 'absolute',
                                  right: isMobile ? '0.5rem' : '0.85rem',
                                  top: '50%',
                                  transform: 'translateY(-50%)',
                                  width: isMobile ? '32px' : '38px',
                                  height: isMobile ? '32px' : '38px',
                                  borderRadius: '50%',
                                  background: 'rgba(15, 23, 42, 0.75)',
                                  backdropFilter: 'blur(8px)',
                                  color: '#ffffff',
                                  border: '1px solid rgba(255,255,255,0.2)',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'all 0.2s',
                                  zIndex: 10
                                }}
                              >
                                <ChevronRight size={isMobile ? 16 : 20} />
                              </button>

                              {/* Screenshot Counter Pill */}
                              <div style={{
                                position: 'absolute',
                                bottom: isMobile ? '0.55rem' : '0.85rem',
                                left: isMobile ? '0.55rem' : '0.85rem',
                                background: 'rgba(15, 23, 42, 0.85)',
                                backdropFilter: 'blur(8px)',
                                color: '#ffffff',
                                fontSize: isMobile ? '0.68rem' : '0.74rem',
                                fontWeight: 700,
                                padding: isMobile ? '0.18rem 0.5rem' : '0.25rem 0.65rem',
                                borderRadius: '9999px',
                                border: '1px solid rgba(255,255,255,0.2)',
                                zIndex: 10
                              }}>
                                {expandedImageIndex + 1} / {screenshotCount} Screens
                              </div>
                            </>
                          )}

                          {/* Scroll Page / Back to Top Action Indicator Button */}
                          {isExpandedScrollable && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (expandedScrollRef.current) {
                                  if (hasExpandedScrolled) {
                                    expandedScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
                                  } else {
                                    expandedScrollRef.current.scrollBy({
                                      top: expandedScrollRef.current.clientHeight * 0.8,
                                      behavior: 'smooth'
                                    });
                                  }
                                }
                              }}
                              title={hasExpandedScrolled ? "Back to top of mockup" : "Scroll to inspect full design"}
                              style={{
                                position: 'absolute',
                                bottom: isMobile ? '0.55rem' : '0.85rem',
                                right: isMobile ? '0.55rem' : '0.85rem',
                                background: hasExpandedScrolled ? 'rgba(2, 132, 199, 0.92)' : 'rgba(15, 23, 42, 0.85)',
                                backdropFilter: 'blur(8px)',
                                color: '#ffffff',
                                fontSize: isMobile ? '0.66rem' : '0.72rem',
                                fontWeight: 700,
                                padding: isMobile ? '0.2rem 0.6rem' : '0.25rem 0.75rem',
                                borderRadius: '9999px',
                                border: hasExpandedScrolled ? '1px solid rgba(56, 189, 248, 0.5)' : '1px solid rgba(255,255,255,0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.35rem',
                                cursor: 'pointer',
                                zIndex: 10,
                                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                transition: 'all 0.25s ease'
                              }}
                            >
                              <span>{hasExpandedScrolled ? '↑ Back to Top' : '↕ Scroll Page'}</span>
                            </button>
                          )}
                        </>
                      )}

                      {/* Top-Right (X) Close Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedAnchorId(null);
                          setExpandedProject(null);

                          // Smoothly keep viewport framed at works section without sudden layout drop
                          const worksEl = document.getElementById('works');
                          if (worksEl) {
                            const rect = worksEl.getBoundingClientRect();
                            if (rect.top < -40 || rect.top > 120) {
                              const targetY = Math.max(0, window.scrollY + rect.top - 15);
                              const startY = window.scrollY;
                              const startTime = performance.now();
                              const duration = 280;
                              const step = (now: number) => {
                                const p = Math.min((now - startTime) / duration, 1);
                                const ease = 1 - Math.pow(1 - p, 3);
                                window.scrollTo(0, startY + (targetY - startY) * ease);
                                if (p < 1) requestAnimationFrame(step);
                              };
                              requestAnimationFrame(step);
                            }
                          }
                        }}
                        title="Close expanded view"
                        aria-label="Close project preview"
                        style={{
                          position: 'absolute',
                          top: isMobile ? '0.6rem' : '1rem',
                          right: isMobile ? '0.6rem' : '1rem',
                          width: isMobile ? '32px' : '38px',
                          height: isMobile ? '32px' : '38px',
                          borderRadius: '50%',
                          background: 'rgba(15, 23, 42, 0.82)',
                          backdropFilter: 'blur(8px)',
                          color: '#ffffff',
                          border: '1px solid rgba(255,255,255,0.25)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          zIndex: 15,
                          transition: 'transform 0.2s ease, background 0.2s ease'
                        }}
                      >
                        <X size={isMobile ? 16 : 18} />
                      </button>
                    </div>

                    {/* Info Row directly below Media Viewport */}
                    <div style={{
                      marginTop: '0.25rem',
                      width: '100%',
                      maxWidth: '100%',
                      minWidth: 0,
                      boxSizing: 'border-box'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: isMobile ? 'flex-start' : 'baseline',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: isMobile ? '0.35rem 0.75rem' : '0.75rem',
                        marginBottom: '0.35rem',
                        width: '100%',
                        minWidth: 0
                      }}>
                        <h3 style={{
                          fontSize: isMobile ? '1.18rem' : '1.35rem',
                          fontWeight: 800,
                          color: '#0f172a',
                          margin: 0,
                          letterSpacing: '-0.02em',
                          lineHeight: 1.3,
                          flex: '1 1 auto',
                          minWidth: 0,
                          wordBreak: 'break-word',
                          overflowWrap: 'anywhere'
                        }}>
                          {work.title}
                        </h3>
                        <span style={{
                          fontSize: isMobile ? '0.78rem' : '0.88rem',
                          fontWeight: 700,
                          color: '#0284c7',
                          background: '#f0f9ff',
                          border: '1px solid #bae6fd',
                          padding: isMobile ? '0.15rem 0.55rem' : '0.2rem 0.65rem',
                          borderRadius: '9999px',
                          flexShrink: 0,
                          alignSelf: isMobile ? 'flex-start' : 'baseline'
                        }}>
                          {work.year || '2025'}
                        </span>
                      </div>

                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        fontSize: isMobile ? '0.78rem' : '0.86rem',
                        width: '100%',
                        minWidth: 0
                      }}>
                        <span style={{
                          color: '#64748b',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                          minWidth: 0,
                          overflowWrap: 'anywhere'
                        }}>
                          {work.subtitle || work.role || 'Project'}
                        </span>
                        <span style={{
                          color: '#64748b',
                          fontWeight: 700,
                          background: '#f1f5f9',
                          padding: '0.12rem 0.5rem',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          flexShrink: 0
                        }}>
                          {work.displayCategory || work.category || 'Platform'}
                        </span>
                      </div>

                      {/* Screenshot thumbnails selector if multi-screen */}
                      {screenshotCount > 1 && (
                        <div style={{
                          display: 'flex',
                          gap: '0.5rem',
                          marginTop: '1rem',
                          overflowX: 'auto',
                          WebkitOverflowScrolling: 'touch',
                          paddingBottom: '0.4rem',
                          width: '100%',
                          maxWidth: '100%',
                          minWidth: 0,
                          boxSizing: 'border-box'
                        }}>
                          {projectGallery.slice(0, 8).map((imgUrl: string, idx: number) => (
                            <button
                              type="button"
                              key={idx}
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedImageIndex(idx);
                              }}
                              style={{
                                width: '56px',
                                height: '36px',
                                borderRadius: '6px',
                                overflow: 'hidden',
                                padding: 0,
                                border: expandedImageIndex === idx ? '2px solid #0284c7' : '1px solid #e2e8f0',
                                cursor: 'pointer',
                                flexShrink: 0,
                                opacity: expandedImageIndex === idx ? 1 : 0.6,
                                transition: 'all 0.2s'
                              }}
                            >
                              <img src={imgUrl} alt="thumbnail" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </button>
                          ))}
                          {screenshotCount > 8 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProject(work);
                                setActiveModalImageIndex(0);
                              }}
                              style={{
                                height: '36px',
                                padding: '0 0.6rem',
                                borderRadius: '6px',
                                background: '#f1f5f9',
                                border: '1px solid #e2e8f0',
                                fontSize: '0.74rem',
                                fontWeight: 700,
                                color: '#0284c7',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center'
                              }}
                            >
                              +{screenshotCount - 8} more
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* RIGHT COLUMN: Credits & Details */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.25rem',
                    borderLeft: isMobile ? 'none' : '1px solid #f1f5f9',
                    paddingLeft: isMobile ? 0 : '1.5rem',
                    borderTop: isMobile ? '1px solid #f1f5f9' : 'none',
                    paddingTop: isMobile ? '1.25rem' : 0,
                    height: '100%',
                    width: '100%',
                    maxWidth: '100%',
                    minWidth: 0,
                    boxSizing: 'border-box'
                  }}>
                    <h4 style={{
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: '#94a3b8',
                      margin: '0 0 0.25rem 0'
                    }}>
                      Credits & Details
                    </h4>

                    <div>
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        color: '#64748b',
                        display: 'block',
                        marginBottom: '0.2rem'
                      }}>
                        Role
                      </span>
                      <span style={{
                        fontSize: '0.94rem',
                        fontWeight: 800,
                        color: '#0f172a'
                      }}>
                        {work.role || 'Fullstack Developer'}
                      </span>
                    </div>

                    <div>
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        color: '#64748b',
                        display: 'block',
                        marginBottom: '0.2rem'
                      }}>
                        Client / Program
                      </span>
                      <span style={{
                        fontSize: '0.92rem',
                        fontWeight: 700,
                        color: '#0f172a'
                      }}>
                        {work.subtitle || 'Independent'}
                      </span>
                    </div>

                    {work.stack && (
                      <div style={{ width: '100%', minWidth: 0 }}>
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          color: '#64748b',
                          display: 'block',
                          marginBottom: '0.45rem'
                        }}>
                          Technologies
                        </span>
                        <div style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '0.4rem',
                          width: '100%',
                          minWidth: 0
                        }}>
                          {work.stack.split('·').slice(0, 6).map((t: string, i: number) => (
                            <span
                              key={i}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.4rem',
                                fontSize: isMobile ? '0.74rem' : '0.78rem',
                                fontWeight: 650,
                                color: '#0f172a',
                                background: '#ffffff',
                                border: '1px solid #e2e8f0',
                                padding: isMobile ? '0.24rem 0.55rem' : '0.28rem 0.65rem',
                                borderRadius: '8px',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                                maxWidth: '100%',
                                transition: 'all 0.2s ease'
                              }}
                              className="tech-stack-chip"
                              title={t.trim()}
                            >
                              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, width: 16, height: 16 }}>
                                {getTechIcon(t)}
                              </span>
                              <span style={{ overflowWrap: 'anywhere' }}>{t.trim()}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {work.impact && (
                      <div style={{ width: '100%', minWidth: 0 }}>
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          color: '#64748b',
                          display: 'block',
                          marginBottom: '0.2rem'
                        }}>
                          Key Impact
                        </span>
                        <p style={{
                          fontSize: '0.84rem',
                          color: '#334155',
                          lineHeight: 1.5,
                          margin: 0,
                          fontWeight: 500,
                          wordBreak: 'break-word',
                          overflowWrap: 'anywhere'
                        }}>
                          {work.impact}
                        </p>
                      </div>
                    )}

                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.65rem',
                      marginTop: 'auto',
                      paddingTop: '1rem',
                      width: '100%',
                      minWidth: 0,
                      boxSizing: 'border-box'
                    }}>
                      {work.link && (
                        <a
                          href={work.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.65rem 0.95rem',
                            borderRadius: '10px',
                            background: '#0f172a',
                            color: '#ffffff',
                            fontSize: '0.84rem',
                            fontWeight: 700,
                            textDecoration: 'none',
                            boxShadow: '0 4px 12px rgba(15,23,42,0.15)'
                          }}
                        >
                          <span>Visit Live Platform</span>
                          <ArrowUpRight size={15} />
                        </a>
                      )}

                      {work.videoUrl && (
                        <a
                          href={work.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.65rem 0.95rem',
                            borderRadius: '10px',
                            background: '#ef4444',
                            color: '#ffffff',
                            fontSize: '0.84rem',
                            fontWeight: 700,
                            textDecoration: 'none',
                            boxShadow: '0 4px 12px rgba(239,68,68,0.2)'
                          }}
                        >
                          <span>Watch on YouTube</span>
                          <Play size={15} fill="#ffffff" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProject(work);
                          setActiveModalImageIndex(expandedImageIndex);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.55rem 0.95rem',
                          borderRadius: '10px',
                          background: '#f0f9ff',
                          color: '#0284c7',
                          border: '1px solid #bae6fd',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        <span>Full Details & Lightbox ({screenshotCount})</span>
                        <Maximize2 size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          };

          const renderNormalCard = (work: any) => {
            const screenshotCount = Array.isArray(work.gallery) && work.gallery.length > 0
              ? work.gallery.length
              : (work.image || work.coverImage ? 1 : 0);
            const isVideo = Boolean(work.videoUrl || work.categoryTab === 'creative');
            const displayImg = work.image || work.coverImage;

            return (
              <motion.div
                layout="position"
                key={work.id || work.slug}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="gallery-project-item"
                onClick={() => {
                  setExpandedAnchorId(work.id || work.slug);
                  setExpandedProject(work);
                  setExpandedImageIndex(0);
                  setIsExpandedMediaLoading(true);

                  // Smooth mathematical cubic ease-out glide to works section (matching Ritchie Ollie)
                  const worksEl = document.getElementById('works');
                  if (worksEl) {
                    const offset = isMobile ? 70 : -15;
                    const targetY = Math.max(0, worksEl.getBoundingClientRect().top + window.scrollY + offset);
                    const startY = window.scrollY;
                    if (Math.abs(targetY - startY) > 25) {
                      const startTime = performance.now();
                      const duration = 280;
                      const step = (now: number) => {
                        const p = Math.min((now - startTime) / duration, 1);
                        const ease = 1 - Math.pow(1 - p, 3);
                        window.scrollTo(0, startY + (targetY - startY) * ease);
                        if (p < 1) requestAnimationFrame(step);
                      };
                      requestAnimationFrame(step);
                    }
                  }
                }}
              >
                {/* 16:9 Thumbnail */}
                <div style={{
                  width: '100%',
                  aspectRatio: '16 / 9',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: '#0f172a',
                  position: 'relative',
                  border: '1px solid rgba(15, 23, 42, 0.08)',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)'
                }}>
                  {displayImg ? (
                    <img
                      src={displayImg}
                      alt={work.title}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: 'top center',
                        transition: 'transform 0.4s ease'
                      }}
                      className="gallery-item-img"
                    />
                  ) : (
                    <div style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff'
                    }}>
                      <Code2 size={24} style={{ opacity: 0.4 }} />
                    </div>
                  )}

                  {/* Screenshot Count or Video pill badge on top-right */}
                  <div style={{
                    position: 'absolute',
                    top: '0.65rem',
                    right: '0.65rem',
                    background: isVideo ? 'rgba(239, 68, 68, 0.9)' : 'rgba(15, 23, 42, 0.82)',
                    backdropFilter: 'blur(6px)',
                    color: '#ffffff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '0.2rem 0.55rem',
                    borderRadius: '9999px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    border: '1px solid rgba(255,255,255,0.2)'
                  }}>
                    {isVideo ? (
                      <>
                        <Play size={10} fill="#ffffff" />
                        <span>Video</span>
                      </>
                    ) : (
                      <>
                        <ImageIcon size={10} />
                        <span>{screenshotCount} {screenshotCount === 1 ? 'Screen' : 'Screens'}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Metadata underneath */}
                <div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    marginBottom: '0.2rem'
                  }}>
                    <h3 style={{
                      fontSize: '0.94rem',
                      fontWeight: 800,
                      color: '#0f172a',
                      margin: 0,
                      letterSpacing: '0.02em',
                      textTransform: 'uppercase',
                      lineHeight: 1.3,
                      display: '-webkit-box',
                      WebkitLineClamp: 1,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      minWidth: 0,
                      flex: '1 1 auto'
                    }}
                    className="gallery-item-title"
                    >
                      {work.title}
                    </h3>
                    <span style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#64748b',
                      flexShrink: 0
                    }}>
                      {work.year || '2025'}
                    </span>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    fontSize: '0.82rem'
                  }}>
                    <span style={{
                      color: '#64748b',
                      fontWeight: 500,
                      display: '-webkit-box',
                      WebkitLineClamp: 1,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {work.subtitle || work.role || 'Project'}
                    </span>
                    <span style={{
                      color: '#0284c7',
                      fontWeight: 700,
                      flexShrink: 0
                    }}>
                      {work.displayCategory || work.category || 'Platform'}
                    </span>
                  </div>

                  <p style={{
                    fontSize: '0.82rem',
                    color: '#475569',
                    lineHeight: 1.5,
                    margin: '0.35rem 0 0 0',
                    fontWeight: 400,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {work.outcome || (work.description ? work.description.replace(/\n+/g, ' ') : work.subtitle)}
                  </p>
                </div>
              </motion.div>
            );
          };

          return (
            <>
              <div
                className="works-grid-image1"
                style={{
                  display: 'grid',
                  gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)',
                  gap: isMobile ? '1.25rem' : '1.75rem 1.25rem',
                  alignItems: 'start',
                  width: '100%',
                  minWidth: 0
                }}
              >
                <AnimatePresence>
                  {expandedWork && renderExpandedPanel(expandedWork)}
                  {remainingWorks.map((work: any) => renderNormalCard(work))}
                </AnimatePresence>
              </div>

              {/* Elegant Pagination Controls */}
              {totalPages > 1 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: isMobile ? 'column' : 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1.25rem',
                    marginTop: '3.5rem',
                    paddingTop: '2rem',
                    borderTop: '1px solid #e2e8f0'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span style={{ fontSize: '0.86rem', color: '#64748b', fontWeight: 500 }}>
                      Showing{' '}
                      <strong style={{ color: '#0f172a', fontWeight: 700 }}>
                        {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredWorks.length)}
                      </strong>{' '}
                      of{' '}
                      <strong style={{ color: '#0f172a', fontWeight: 700 }}>{filteredWorks.length}</strong>{' '}
                      projects
                    </span>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '0.15rem 0.55rem',
                        borderRadius: '9999px',
                        background: '#f1f5f9',
                        color: '#0284c7'
                      }}
                    >
                      Page {currentPage} of {totalPages}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => handlePageChange(currentPage - 1)}
                      aria-label="Previous Page"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.5rem 0.95rem',
                        borderRadius: '12px',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        background: '#ffffff',
                        color: currentPage === 1 ? '#cbd5e1' : '#0f172a',
                        border: '1px solid #e2e8f0',
                        cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
                      }}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6"></polyline>
                      </svg>
                      <span>Prev</span>
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                      const isActive = pageNum === currentPage;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => handlePageChange(pageNum)}
                          style={{
                            minWidth: '40px',
                            height: '40px',
                            borderRadius: '12px',
                            fontSize: '0.85rem',
                            fontWeight: isActive ? 700 : 500,
                            background: isActive ? '#0f172a' : '#ffffff',
                            color: isActive ? '#ffffff' : '#475569',
                            border: isActive ? '1px solid #0f172a' : '1px solid #e2e8f0',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease',
                            boxShadow: isActive ? '0 4px 12px rgba(15,23,42,0.18)' : '0 1px 2px rgba(0,0,0,0.04)'
                          }}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => handlePageChange(currentPage + 1)}
                      aria-label="Next Page"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.5rem 0.95rem',
                        borderRadius: '12px',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        background: '#ffffff',
                        color: currentPage === totalPages ? '#cbd5e1' : '#0f172a',
                        border: '1px solid #e2e8f0',
                        cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
                      }}
                    >
                      <span>Next</span>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </>
          );
        })()}      </section>

      {/* =========================================================================
         4. STATEMENT & FOCUS AREAS ("I focus on")
         ========================================================================= */}
      <section id="about" className="focus-section-container" style={{
        padding: '5rem 1.5rem',
        maxWidth: '1240px',
        margin: '0 auto',
        textAlign: 'center',
        position: 'relative'
      }}>
        <span 
          className="editorial-serif-italic"
          style={{
            fontSize: '2.4rem',
            color: '#0f172a',
            display: 'block',
            marginBottom: '2.5rem'
          }}
        >
          About & Focus
        </span>

        <div className="focus-grid-layout" style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(180px, 220px) 1fr minmax(180px, 220px)',
          gap: '2.5rem',
          alignItems: 'center'
        }}>
          {/* Left Column */}
          <div className="focus-left-pills" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', alignItems: 'flex-start' }}>
            {[
              { label: "Full-Stack Web Apps", color: "#ea580c", bg: "#fff7ed", border: "#fed7aa" },
              { label: "Enterprise Systems", color: "#0284c7", bg: "#f0f9ff", border: "#bae6fd" },
              { label: "AI-Powered Features", color: "#4f46e5", bg: "#eef2ff", border: "#c7d2fe" }
            ].map((p, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.04, x: 4 }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  padding: '0.55rem 1.25rem',
                  borderRadius: '9999px',
                  background: '#ffffff',
                  border: `1.5px solid ${p.border}`,
                  boxShadow: '0 4px 14px rgba(0,0,0,0.04)',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  color: '#0f172a'
                }}
              >
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: p.color }} />
                <span>{p.label}</span>
              </motion.div>
            ))}
          </div>

          {/* Center Column: Statement */}
          <blockquote className="focus-center-quote" style={{
            fontSize: 'clamp(1.7rem, 3.4vw, 2.6rem)',
            fontWeight: 400,
            letterSpacing: '-0.025em',
            lineHeight: 1.25,
            color: '#0f172a',
            margin: 0,
            textAlign: 'center'
          }}>
            I translate complex business workflows into reliable web applications, internal tools, and AI-powered systems{' '}
            <span style={{ color: '#64748b' }}>
              from frontend interfaces to backend architecture.
            </span>
          </blockquote>

          {/* Right Column */}
          <div className="focus-right-pills" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', alignItems: 'flex-end' }}>
            {[
              { label: "Data Dashboards", color: "#059669", bg: "#f0fdf4", border: "#bbf7d0" },
              { label: "API & SQL Databases", color: "#0d9488", bg: "#f0fdfa", border: "#99f6e4" },
              { label: "UI Implementation", color: "#db2777", bg: "#fdf2f8", border: "#fbcfe8" }
            ].map((p, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.04, x: -4 }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  padding: '0.55rem 1.25rem',
                  borderRadius: '9999px',
                  background: '#ffffff',
                  border: `1.5px solid ${p.border}`,
                  boxShadow: '0 4px 14px rgba(0,0,0,0.04)',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  color: '#0f172a'
                }}
              >
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: p.color }} />
                <span>{p.label}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <p style={{
          maxWidth: '780px',
          margin: '2.75rem auto 0 auto',
          fontSize: '1rem',
          lineHeight: 1.7,
          color: '#475569',
          textAlign: 'center'
        }}>
          I am a Full-Stack Developer working across frontend and backend development, enterprise information systems, and applied AI. At PT PAL Indonesia (Persero), I contribute to internal Human Capital Management and HRIS platforms—working with stakeholders to turn multi-step operational and administrative requirements into maintainable production software using Next.js, TypeScript, Laravel, SQL databases, and Python NLP pipelines.
        </p>
      </section>

      {/* =========================================================================
         5. SERVICES & TECHNICAL SKILLS
         ========================================================================= */}
      <section id="services" style={{
        padding: '5rem 1.5rem',
        maxWidth: '1380px',
        margin: '0 auto'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <span className="editorial-kicker">
            / Services & Capabilities /
          </span>
          <h2 style={{
            fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
            fontWeight: 400,
            letterSpacing: '-0.025em',
            margin: 0,
            color: '#0f172a'
          }}>
            What I Can Build for You
          </h2>
          <p style={{
            fontSize: '1rem',
            color: '#64748b',
            maxWidth: '640px',
            margin: '0.85rem auto 0 auto',
            lineHeight: 1.6
          }}>
            Practical software engineering focused on solving operational bottlenecks, automating manual workflows, and shipping reliable digital products.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
          gap: '1.75rem'
        }}>
          {servicesList.map((svc) => (
            <motion.div
              key={svc.num}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.25 }}
              style={{
                background: '#ffffff',
                border: '1.5px solid #e2e8f0',
                borderRadius: '24px',
                padding: '2.1rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 10px 30px rgba(0,0,0,0.03)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem' }}>
                  <span style={{ fontSize: '2.1rem', fontWeight: 300, color: '#0ea5e9', lineHeight: 1 }}>{svc.num}</span>
                  <span style={{ fontSize: '0.75rem', background: '#f8fafc', color: '#0f172a', padding: '0.3rem 0.75rem', borderRadius: '9999px', fontWeight: 700, border: '1px solid #e2e8f0' }}>
                    {svc.badge}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
                  {svc.title}
                </h3>
                {svc.valueProp && (
                  <p style={{ fontSize: '0.92rem', color: '#0284c7', fontWeight: 600, lineHeight: 1.5, marginBottom: '0.75rem' }}>
                    {svc.valueProp}
                  </p>
                )}
                <p style={{ fontSize: '0.92rem', color: '#334155', lineHeight: 1.6, marginBottom: '1.35rem', fontWeight: 400 }}>
                  {svc.desc}
                </p>

                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {svc.checks.map((chk, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.88rem', color: '#1e293b', lineHeight: 1.5, fontWeight: 500 }}>
                      <Check size={17} color="#0284c7" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>{chk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={`https://wa.me/${whatsapp}?text=Hi%20Hilman,%20I'd%20like%20to%20discuss%20${encodeURIComponent(svc.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#0284c7',
                  textDecoration: 'none',
                  paddingTop: '1rem',
                  borderTop: '1px solid #f1f5f9'
                }}
              >
                <span>Discuss This Service</span>
                <ArrowUpRight size={14} />
              </a>
            </motion.div>
          ))}
        </div>

        {/* Technical Skills Grid */}
        <div id="skills" style={{ marginTop: '5rem', paddingTop: '4rem', borderTop: '1px solid #e2e8f0' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.75rem' }}>
            <span className="editorial-kicker">
              / Technical Stack /
            </span>
            <h3 style={{
              fontSize: 'clamp(1.85rem, 3.8vw, 2.75rem)',
              fontWeight: 400,
              letterSpacing: '-0.025em',
              margin: 0,
              color: '#0f172a'
            }}>
              Core Technologies
            </h3>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: '1.5rem'
          }}>
            {skillCategories.map((cat) => (
              <div
                key={cat.title}
                style={{
                  background: '#ffffff',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: '20px',
                  padding: '1.65rem',
                  boxShadow: '0 6px 20px rgba(0,0,0,0.02)'
                }}
              >
                <h4 style={{
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#0284c7',
                  margin: '0 0 1rem 0'
                }}>
                  {cat.title}
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {cat.items.map((item) => (
                    <span
                      key={item}
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        color: '#0f172a',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        padding: '0.38rem 0.8rem',
                        borderRadius: '9999px'
                      }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
         6. PROCESS SECTION
         ========================================================================= */}
      <section id="process" style={{
        padding: '5rem 1.5rem',
        maxWidth: '1380px',
        margin: '0 auto',
        position: 'relative'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '4.5rem' }}>
          <span className="editorial-kicker">
            / How The Process /
          </span>
          <h2 style={{
            fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
            fontWeight: 400,
            letterSpacing: '-0.025em',
            margin: 0,
            color: '#0f172a'
          }}>
            Here's how it works
          </h2>
        </div>

        {/* 3 Interactive Process Cards */}
        <div 
          className="process-cards-grid"
          onMouseEnter={() => setProcessHovered(true)}
          onMouseLeave={() => {
            setProcessHovered(false);
            setHoveredProcessCard(null);
          }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: '2.5rem',
            position: 'relative',
            padding: '1.5rem 0'
          }}
        >
          {/* SVG Connector 1 */}
          <motion.svg
            width="144"
            height="56"
            viewBox="0 0 144 56"
            fill="none"
            animate={{
              x: '-50%',
              y: processHovered ? 0 : 16,
              rotate: processHovered ? 0 : -14
            }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            style={{
              position: 'absolute',
              top: '4px',
              left: '32.8%',
              zIndex: 15,
              pointerEvents: 'none'
            }}
            className="desktop-connector"
          >
            <circle cx="14" cy="36" r="3.5" stroke="#0ea5e9" strokeWidth="2" fill="#ffffff" />
            <path d="M 18 34 C 48 14, 96 8, 126 15" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" />
            <circle cx="130" cy="15" r="3.5" stroke="#0ea5e9" strokeWidth="2" fill="#ffffff" />
          </motion.svg>

          {/* SVG Connector 2 */}
          <motion.svg
            width="152"
            height="76"
            viewBox="0 0 152 76"
            fill="none"
            animate={{
              x: '-50%',
              y: processHovered ? 0 : 28,
              rotate: processHovered ? 0 : 28
            }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            style={{
              position: 'absolute',
              bottom: '22px',
              left: '67%',
              zIndex: 15,
              pointerEvents: 'none'
            }}
            className="desktop-connector"
          >
            <circle cx="14" cy="34" r="3.5" stroke="#0ea5e9" strokeWidth="2" fill="#ffffff" />
            <path d="M 18 34 C 40 34, 58 22, 70 8 C 76 2, 82 6, 78 22 C 70 42, 62 62, 78 64 C 94 66, 122 54, 134 46" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" />
            <circle cx="138" cy="46" r="3.5" stroke="#0ea5e9" strokeWidth="2" fill="#ffffff" />
          </motion.svg>

          {/* Card 01: Discover */}
          <motion.div
            className="process-card"
            animate={{
              rotate: isMobile ? 0 : (processHovered ? 0 : -5),
              y: isMobile ? 0 : (processHovered ? (hoveredProcessCard === 1 ? -8 : 0) : 12),
              scale: hoveredProcessCard === 1 ? 1.015 : 1
            }}
            transition={{ type: 'spring', stiffness: 220, damping: 22, mass: 0.8 }}
            onMouseEnter={() => setHoveredProcessCard(1)}
            onMouseLeave={() => setHoveredProcessCard(null)}
            style={{
              background: '#ffffff',
              borderRadius: '28px',
              padding: '2.5rem',
              boxShadow: hoveredProcessCard === 1 
                ? '0 28px 56px -10px rgba(14, 165, 233, 0.16), 0 2px 10px rgba(0,0,0,0.04)'
                : '0 20px 40px -10px rgba(14, 165, 233, 0.08), 0 2px 10px rgba(0,0,0,0.03)',
              border: '1.5px solid #e2e8f0',
              minHeight: '380px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              cursor: 'pointer'
            }}
          >
            <span style={{ fontSize: '2.8rem', fontWeight: 300, color: '#0f172a', lineHeight: 1 }}>01</span>
            <div>
              <h3 style={{ fontSize: '1.45rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.65rem' }}>Discover & Scope</h3>
              <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.55, margin: 0 }}>
                Understand your business workflows, operational bottlenecks, and technical requirements to define a clear, practical project scope.
              </p>
            </div>
          </motion.div>

          {/* Card 02: Design */}
          <motion.div
            className="process-card"
            animate={{
              rotate: isMobile ? 0 : (processHovered ? 0 : 2.5),
              y: isMobile ? 0 : (processHovered ? (hoveredProcessCard === 2 ? -8 : 0) : -26),
              scale: hoveredProcessCard === 2 ? 1.015 : 1
            }}
            transition={{ type: 'spring', stiffness: 220, damping: 22, mass: 0.8 }}
            onMouseEnter={() => setHoveredProcessCard(2)}
            onMouseLeave={() => setHoveredProcessCard(null)}
            style={{
              background: '#ffffff',
              borderRadius: '28px',
              padding: '2.5rem',
              boxShadow: hoveredProcessCard === 2 
                ? '0 32px 64px -10px rgba(14, 165, 233, 0.2), 0 2px 10px rgba(0,0,0,0.04)'
                : '0 25px 50px -10px rgba(14, 165, 233, 0.12), 0 2px 10px rgba(0,0,0,0.03)',
              border: '1.5px solid #e2e8f0',
              minHeight: '380px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              zIndex: 5,
              cursor: 'pointer'
            }}
          >
            <span style={{ fontSize: '2.8rem', fontWeight: 300, color: '#0f172a', lineHeight: 1 }}>02</span>
            <div>
              <h3 style={{ fontSize: '1.45rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.65rem' }}>Design & Architecture</h3>
              <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.55, margin: 0 }}>
                Structure database schemas, API contracts, and responsive UI layouts so both user experience and system logic align before build.
              </p>
            </div>
          </motion.div>

          {/* Card 03: Deliver */}
          <motion.div
            className="process-card"
            animate={{
              rotate: isMobile ? 0 : (processHovered ? 0 : -2.5),
              y: isMobile ? 0 : (processHovered ? (hoveredProcessCard === 3 ? -8 : 0) : 28),
              scale: hoveredProcessCard === 3 ? 1.015 : 1
            }}
            transition={{ type: 'spring', stiffness: 220, damping: 22, mass: 0.8 }}
            onMouseEnter={() => setHoveredProcessCard(3)}
            onMouseLeave={() => setHoveredProcessCard(null)}
            style={{
              background: '#ffffff',
              borderRadius: '28px',
              padding: '2.5rem',
              boxShadow: hoveredProcessCard === 3 
                ? '0 28px 56px -10px rgba(14, 165, 233, 0.16), 0 2px 10px rgba(0,0,0,0.04)'
                : '0 20px 40px -10px rgba(14, 165, 233, 0.08), 0 2px 10px rgba(0,0,0,0.03)',
              border: '1.5px solid #e2e8f0',
              minHeight: '380px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              cursor: 'pointer'
            }}
          >
            <span style={{ fontSize: '2.8rem', fontWeight: 300, color: '#0f172a', lineHeight: 1 }}>03</span>
            <div>
              <h3 style={{ fontSize: '1.45rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.65rem' }}>Build & Deploy</h3>
              <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.55, margin: 0 }}>
                Develop maintainable frontend and backend code using Next.js, TypeScript, Laravel, or Python, followed by testing and production deployment.
              </p>
            </div>
          </motion.div>
        </div>

        
      </section>

            {/* =========================================================================
         7. ABOUT & CAREER TIMELINE (Full-Stage Interactive Experience Orbit)
         ========================================================================= */}
      <section id="experience" style={{
        padding: '3rem 1.5rem 3.5rem 1.5rem',
        width: '100%',
        maxWidth: '1560px',
        margin: '0 auto',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center', marginBottom: isMobile ? '2.25rem' : '2.5rem' }}>
          <span className="editorial-kicker" style={{ marginBottom: '0.25rem', fontSize: '1rem' }}>
            / Career & Trajectory /
          </span>
          <h2 style={{
            fontSize: 'clamp(2.2rem, 4.2vw, 3.4rem)',
            fontWeight: 500,
            letterSpacing: '-0.025em',
            margin: '0 0 0.35rem 0',
            color: '#0f172a',
            lineHeight: 1.15
          }}>
            Work & Leadership <span style={{ fontWeight: 300, color: '#94a3b8' }}>Experience</span>
          </h2>
          <p style={{
            fontSize: '0.94rem',
            color: '#64748b',
            maxWidth: '640px',
            margin: '0 auto',
            lineHeight: 1.5
          }}>
            Select any organization node to view project responsibilities, technical contributions, and stakeholder collaboration.
          </p>
        </div>

        {(() => {
          const compMetaMap: Record<string, { icon: React.ReactNode; bg: string; color: string; short: string; tags: string[] }> = {
            'exp-pal': { 
              icon: <Anchor size={22} strokeWidth={2.2} />, 
              bg: 'linear-gradient(135deg, rgba(2, 132, 199, 0.12) 0%, rgba(56, 189, 248, 0.06) 100%)', 
              color: '#0284c7', 
              short: 'PT PAL Indonesia', 
              tags: ['HRIS Architecture', 'Next.js', 'Enterprise Workflows', 'Relational DB'] 
            },
            'exp-mandala-strat': { 
              icon: <HeartHandshake size={22} strokeWidth={2.2} />, 
              bg: 'linear-gradient(135deg, rgba(225, 29, 72, 0.12) 0%, rgba(251, 113, 133, 0.06) 100%)', 
              color: '#e11d48', 
              short: 'Mandala Pure Love', 
              tags: ['Inclusive Strategy', 'Kafe Among Rasa', 'Sociopreneurship', 'Creative Direction'] 
            },
            'exp-mandala-dev': { 
              icon: <Sprout size={22} strokeWidth={2.2} />, 
              bg: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(52, 211, 153, 0.06) 100%)', 
              color: '#059669', 
              short: 'BrewTech (Innovillage)', 
              tags: ['BrewTech', 'Next.js', 'TypeScript', 'Innovillage Top 180'] 
            },
            'exp-nzbox': { 
              icon: <Shirt size={22} strokeWidth={2.2} />, 
              bg: 'linear-gradient(135deg, rgba(147, 51, 234, 0.12) 0%, rgba(192, 132, 252, 0.06) 100%)', 
              color: '#9333ea', 
              short: 'NZ Box Smart Laundry', 
              tags: ['Campaign Strategy', 'Performance Ads', 'Brand Marketing', 'Growth'] 
            },
            'exp-seal': { 
              icon: <Zap size={22} strokeWidth={2.2} />, 
              bg: 'linear-gradient(135deg, rgba(217, 119, 6, 0.12) 0%, rgba(251, 191, 36, 0.06) 100%)', 
              color: '#d97706', 
              short: 'SEAL Accelerator', 
              tags: ['Disnakertrans Jatim', 'ProFile+ HRIS', 'Figma', 'Design Systems'] 
            },
            'exp-hmti-chair': { 
              icon: <GraduationCap size={22} strokeWidth={2.2} />, 
              bg: 'linear-gradient(135deg, rgba(37, 99, 235, 0.12) 0%, rgba(96, 165, 250, 0.06) 100%)', 
              color: '#2563eb', 
              short: 'HMTI Polinema', 
              tags: ['Executive Leadership', '30+ Agendas', 'Inter-Campus Collaboration'] 
            }
          };

          const activeExpId = selectedExpId || experiencesList[0]?.id || 'exp-pal';
          const activeExp = experiencesList.find((e: any) => e.id === activeExpId) || experiencesList[0];
          const activeMeta = compMetaMap[activeExp.id] || { icon: <Briefcase size={22} strokeWidth={2.2} />, bg: '#f1f5f9', color: '#0f172a', short: activeExp.company, tags: ['Fullstack', 'UI/UX'] };

          const orbitExperiences = experiencesList.slice(0, 6);
          const activeIdx = orbitExperiences.findIndex((e: any) => e.id === activeExp.id);

          const orbitImagesData = orbitExperiences.map((exp: any) => {
            const meta = compMetaMap[exp.id] || { icon: '✦', bg: '#f1f5f9', color: '#0f172a', short: exp.company, tags: [] };
            const isSelected = exp.id === activeExpId;
            const periodStr = (exp.period || exp.start_date || '');
            const isCurrent = periodStr.toLowerCase().includes('present');
            const displayPeriod = periodStr.includes('—') 
              ? periodStr.split('—').map((s: string) => s.trim()).join(' – ') 
              : periodStr;
            const roleSnippet = exp.role ? exp.role.split('–')[0].split('-')[0].trim() : '';

            // Micro-tags for mobile satellite nodes
            const microTags: Record<string, string> = {
              'exp-pal': 'PAL',
              'exp-mandala-strat': 'MPL',
              'exp-mandala-dev': 'Brew',
              'exp-nzbox': 'NZ Box',
              'exp-seal': 'SEAL',
              'exp-hmti-chair': 'HMTI'
            };

            return {
              src: '',
              alt: exp.company,
              node: (
                <div 
                  className="orbit-card-glass"
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: isMobile ? '16px' : '22px',
                    background: isSelected 
                      ? 'linear-gradient(145deg, #ffffff 0%, #f0f9ff 55%, #e0f2fe 100%)' 
                      : 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    border: isSelected 
                      ? '2px solid #0284c7' 
                      : '1.5px solid rgba(226, 232, 240, 0.9)',
                    boxShadow: isSelected 
                      ? (isMobile ? '0 10px 24px -4px rgba(2, 132, 199, 0.45), 0 0 16px rgba(56, 189, 248, 0.4)' : '0 16px 36px -6px rgba(2, 132, 199, 0.35), 0 0 24px rgba(56, 189, 248, 0.3)') 
                      : '0 8px 20px -6px rgba(15, 23, 42, 0.08), 0 2px 6px rgba(0, 0, 0, 0.03)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: isMobile ? 'center' : 'space-between',
                    gap: isMobile ? '3px' : undefined,
                    padding: isMobile ? '4px 2px' : '0.85rem 0.75rem 0.75rem 0.75rem',
                    color: '#0f172a',
                    textAlign: 'center',
                    transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    cursor: 'pointer',
                    userSelect: 'none',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  {/* Subtle Top Specular Sheen */}
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '35%',
                    background: 'linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 100%)',
                    pointerEvents: 'none',
                    borderRadius: isMobile ? '16px 16px 0 0' : '22px 22px 0 0'
                  }} />

                  {isMobile ? (
                    /* Mobile Satellite: High-fidelity Crystal Node */
                    <>
                      <div style={{
                        color: isSelected ? '#0284c7' : meta.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transform: isSelected ? 'scale(1.15)' : 'scale(1)',
                        transition: 'transform 0.2s ease',
                        position: 'relative',
                        zIndex: 2
                      }}>
                        {React.cloneElement(meta.icon as any, { size: isSelected ? 20 : 17, strokeWidth: 2.2 })}
                      </div>
                      <span style={{
                        fontSize: '0.58rem',
                        fontWeight: 800,
                        lineHeight: 1,
                        letterSpacing: '-0.02em',
                        color: isSelected ? '#0284c7' : '#475569',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '44px',
                        position: 'relative',
                        zIndex: 2
                      }}>
                        {microTags[exp.id] || meta.short}
                      </span>
                    </>
                  ) : (
                    /* Desktop Satellite: Full Informative Glass Card */
                    <>
                      {/* Clean Vector SVG Brand Badge */}
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '12px',
                        background: isSelected ? '#dbeafe' : meta.bg,
                        color: isSelected ? '#0284c7' : meta.color,
                        border: isSelected ? '1.5px solid #93c5fd' : '1px solid rgba(226, 232, 240, 0.8)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: isSelected 
                          ? '0 4px 14px rgba(2, 132, 199, 0.2)' 
                          : '0 2px 8px rgba(0,0,0,0.03)',
                        flexShrink: 0,
                        position: 'relative',
                        zIndex: 2
                      }}>
                        {meta.icon}
                      </div>

                      {/* Company & Role Headline */}
                      <div style={{ position: 'relative', zIndex: 2, width: '100%', overflow: 'hidden' }}>
                        <span style={{
                          fontSize: '0.78rem',
                          fontWeight: 800,
                          lineHeight: 1.2,
                          letterSpacing: '-0.015em',
                          display: '-webkit-box',
                          WebkitLineClamp: 1,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          color: isSelected ? '#0369a1' : '#0f172a'
                        }}>
                          {meta.short}
                        </span>
                        <span style={{
                          fontSize: '0.65rem',
                          fontWeight: 600,
                          lineHeight: 1.2,
                          color: isSelected ? '#0284c7' : '#64748b',
                          display: '-webkit-box',
                          WebkitLineClamp: 1,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          marginTop: '2px'
                        }}>
                          {roleSnippet}
                        </span>
                      </div>

                      {/* Period or Current Status Pill Badge */}
                      <div style={{ position: 'relative', zIndex: 2, width: '100%' }}>
                        {isCurrent ? (
                          <span style={{
                            fontSize: '0.64rem',
                            fontWeight: 700,
                            padding: '0.18rem 0.5rem',
                            borderRadius: '9999px',
                            background: '#dcfce7',
                            color: '#15803d',
                            border: '1px solid rgba(34, 197, 94, 0.3)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            lineHeight: 1
                          }}>
                            <span style={{
                              width: '5px',
                              height: '5px',
                              borderRadius: '50%',
                              background: '#16a34a',
                              boxShadow: '0 0 6px rgba(34, 197, 94, 0.6)'
                            }} />
                            Current
                          </span>
                        ) : (
                          <span style={{
                            fontSize: '0.65rem',
                            fontWeight: 600,
                            color: isSelected ? '#0369a1' : '#64748b',
                            padding: '0.12rem 0.4rem',
                            borderRadius: '6px',
                            background: isSelected ? '#e0f2fe' : '#f8fafc',
                            border: isSelected ? '1px solid #bae6fd' : '1px solid #f1f5f9',
                            display: 'inline-block',
                            lineHeight: 1.2
                          }}>
                            {displayPeriod}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )
            };
          });

          return (
            <div>
              {/* Full-width Orbit Images Interactive Stage */}
              <div style={{
                position: 'relative',
                width: '100%',
                maxWidth: '1520px',
                margin: isMobile ? '0.75rem auto 0 auto' : '0 auto',
                height: isMobile ? '230px' : '490px',
                overflow: 'visible'
              }}>
                <OrbitImages
                  images={orbitImagesData}
                  shape="ellipse"
                  baseWidth={isMobile ? 380 : 1400}
                  radiusX={isMobile ? 155 : 700}
                  radiusY={isMobile ? 60 : 180}
                  rotation={isMobile ? -1 : -2}
                  duration={36}
                  itemSize={isMobile ? 50 : 132}
                  itemRadius={isMobile ? 15 : 22}
                  depth={isMobile ? 0.6 : 0.68}
                  showPath={true}
                  pathColor="rgba(2, 132, 199, 0.28)"
                  pathWidth={isMobile ? 1.5 : 2}
                  pathDash={isMobile ? 4 : 6}
                  hoverSpeed={0.15}
                  clickToFront={true}
                  onItemClick={(idx: number) => {
                    const selected = orbitExperiences[idx];
                    if (selected) {
                      setSelectedExpId(selected.id);
                    }
                  }}
                  centerContent={
                    !isMobile ? (
                      /* Desktop Interactive Trajectory Console */
                      <div 
                        className="orbit-center-console"
                        style={{
                          maxWidth: '540px',
                          width: '88vw',
                          background: 'rgba(255, 255, 255, 0.94)',
                          backdropFilter: 'blur(20px)',
                          WebkitBackdropFilter: 'blur(20px)',
                          border: '1.5px solid rgba(2, 132, 199, 0.35)',
                          borderRadius: '24px',
                          padding: '1.2rem 1.55rem',
                          boxShadow: '0 24px 60px -15px rgba(2, 132, 199, 0.22), 0 4px 20px rgba(15, 23, 42, 0.04)',
                          position: 'relative',
                          textAlign: 'left',
                          pointerEvents: 'auto',
                          userSelect: 'none'
                        }}
                      >
                        {/* Top Row: Milestone Kicker & Live Status */}
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                          marginBottom: '0.65rem'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <span style={{
                              fontSize: '0.68rem',
                              fontWeight: 800,
                              letterSpacing: '0.06em',
                              textTransform: 'uppercase',
                              color: '#0284c7',
                              background: 'rgba(2, 132, 199, 0.08)',
                              padding: '0.2rem 0.55rem',
                              borderRadius: '9999px',
                              border: '1px solid rgba(2, 132, 199, 0.2)'
                            }}>
                              Milestone {activeIdx + 1} / {orbitExperiences.length}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>·</span>
                            <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>Active Trajectory Focus</span>
                          </div>

                          {((activeExp.period || activeExp.start_date || '').toLowerCase().includes('present')) ? (
                            <span style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              color: '#15803d',
                              background: '#dcfce7',
                              padding: '0.2rem 0.6rem',
                              borderRadius: '9999px',
                              border: '1px solid rgba(22, 163, 74, 0.3)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.3rem'
                            }}>
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#16a34a', boxShadow: '0 0 6px #16a34a' }} />
                              Current Role
                            </span>
                          ) : (
                            <span style={{
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              color: '#64748b',
                              background: '#f1f5f9',
                              padding: '0.2rem 0.6rem',
                              borderRadius: '9999px',
                              border: '1px solid #e2e8f0'
                            }}>
                              {activeExp.period}
                            </span>
                          )}
                        </div>

                        {/* Main Headline: Icon + Company & Role Title */}
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.85rem',
                          marginBottom: '0.65rem'
                        }}>
                          <div style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '12px',
                            background: activeMeta.bg,
                            color: activeMeta.color,
                            border: '1px solid rgba(226, 232, 240, 0.9)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
                          }}>
                            {activeMeta.icon}
                          </div>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <span style={{
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              color: '#0284c7',
                              letterSpacing: '0.03em',
                              textTransform: 'uppercase',
                              display: 'block'
                            }}>
                              {activeExp.company}
                            </span>
                            <h3 style={{
                              fontSize: '1.15rem',
                              fontWeight: 800,
                              color: '#0f172a',
                              margin: '0.1rem 0 0 0',
                              letterSpacing: '-0.02em',
                              lineHeight: 1.25
                            }}>
                              {activeExp.role}
                            </h3>
                          </div>
                        </div>

                        {/* Impact Description */}
                        <p style={{
                          fontSize: '0.85rem',
                          color: '#475569',
                          lineHeight: 1.5,
                          margin: '0 0 0.75rem 0'
                        }}>
                          {activeExp.description}
                        </p>

                        {/* Key Focus Tags & Stepper Dots */}
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          flexWrap: 'wrap',
                          paddingTop: '0.6rem',
                          borderTop: '1px solid #f1f5f9'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                            {(activeMeta.tags || []).slice(0, 3).map((tag: string, tIdx: number) => (
                              <span key={tIdx} style={{
                                fontSize: '0.68rem',
                                fontWeight: 600,
                                padding: '0.18rem 0.5rem',
                                borderRadius: '6px',
                                background: '#f8fafc',
                                color: '#334155',
                                border: '1px solid #e2e8f0'
                              }}>
                                {tag}
                              </span>
                            ))}
                          </div>

                          {/* Stepper Navigation Dots */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            {orbitExperiences.map((expItem: any) => {
                              const isDotActive = expItem.id === activeExp.id;
                              return (
                                <button
                                  key={expItem.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedExpId(expItem.id);
                                  }}
                                  title={`Switch to ${expItem.company}`}
                                  style={{
                                    width: isDotActive ? '20px' : '8px',
                                    height: '8px',
                                    borderRadius: '9999px',
                                    background: isDotActive ? '#0284c7' : '#cbd5e1',
                                    border: 'none',
                                    cursor: 'pointer',
                                    transition: 'all 0.25s ease',
                                    padding: 0
                                  }}
                                />
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Mobile Starlight Celestial Core (Zero collision, pure aesthetic) */
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'none'
                      }}>
                        <div style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          background: 'radial-gradient(circle, #38bdf8 0%, #0284c7 65%, transparent 100%)',
                          boxShadow: '0 0 16px rgba(56, 189, 248, 0.6)',
                          border: '1.5px solid rgba(255, 255, 255, 0.9)'
                        }} />
                      </div>
                    )
                  }
                />
              </div>

              {/* Inspected Experience Milestone Showcase Cockpit for Mobile View */}
              {isMobile && activeExp && (
                <motion.div
                  key={activeExp.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    maxWidth: '540px',
                    width: '94%',
                    margin: '0.4rem auto 0 auto',
                    background: '#ffffff',
                    border: '1.5px solid rgba(2, 132, 199, 0.35)',
                    borderRadius: '24px',
                    padding: isMobile ? '1.15rem 1.25rem' : '1.25rem 1.35rem',
                    boxShadow: '0 16px 40px -10px rgba(2, 132, 199, 0.15), 0 2px 10px rgba(15, 23, 42, 0.03)',
                    position: 'relative'
                  }}
                >
                  {/* Top Row: Milestone Index & Current Status */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    marginBottom: '0.65rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                        color: '#0284c7',
                        background: '#f0f9ff',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '9999px',
                        border: '1px solid #bae6fd'
                      }}>
                        Milestone {activeIdx + 1} / {orbitExperiences.length}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>·</span>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>Active Trajectory</span>
                    </div>

                    {((activeExp.period || activeExp.start_date || '').toLowerCase().includes('present')) ? (
                      <span style={{
                        fontSize: '0.66rem',
                        fontWeight: 700,
                        color: '#15803d',
                        background: '#dcfce7',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '9999px',
                        border: '1px solid rgba(34, 197, 94, 0.3)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.28rem'
                      }}>
                        <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#16a34a', boxShadow: '0 0 6px #16a34a' }} />
                        Current
                      </span>
                    ) : (
                      <span style={{
                        fontSize: '0.68rem',
                        fontWeight: 600,
                        color: '#64748b',
                        background: '#f1f5f9',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '9999px',
                        border: '1px solid #e2e8f0'
                      }}>
                        {activeExp.period}
                      </span>
                    )}
                  </div>

                  {/* Main Headline: Icon + Company & Role Title */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    marginBottom: '0.65rem'
                  }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      background: activeMeta.bg,
                      color: activeMeta.color,
                      border: '1px solid rgba(226, 232, 240, 0.9)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
                    }}>
                      {activeMeta.icon}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span style={{
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        color: '#0284c7',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        display: 'block'
                      }}>
                        {activeExp.company}
                      </span>
                      <h3 style={{
                        fontSize: '1.12rem',
                        fontWeight: 800,
                        color: '#0f172a',
                        margin: '0.1rem 0 0 0',
                        letterSpacing: '-0.02em',
                        lineHeight: 1.25
                      }}>
                        {activeExp.role}
                      </h3>
                    </div>
                  </div>

                  {/* Description */}
                  <p style={{
                    fontSize: '0.86rem',
                    color: '#475569',
                    lineHeight: 1.55,
                    margin: '0 0 0.75rem 0'
                  }}>
                    {activeExp.description}
                  </p>

                  {/* Skills / Key Focus Highlights */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.4rem',
                    marginBottom: '0.85rem'
                  }}>
                    {(activeMeta.tags || []).slice(0, 3).map((tag: string, tIdx: number) => (
                      <span
                        key={tIdx}
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 600,
                          padding: '0.18rem 0.5rem',
                          borderRadius: '6px',
                          background: '#f8fafc',
                          color: '#334155',
                          border: '1px solid #e2e8f0'
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Mobile Interactive Touch Stepper Bar */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid #f1f5f9'
                  }}>
                    <button
                      type="button"
                      onClick={() => {
                        const prevIdx = (activeIdx - 1 + orbitExperiences.length) % orbitExperiences.length;
                        setSelectedExpId(orbitExperiences[prevIdx].id);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '0.4rem 0.75rem',
                        borderRadius: '9999px',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        color: '#334155',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      <ChevronLeft size={14} />
                      <span>Prev</span>
                    </button>

                    {/* Stepper Dots */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      {orbitExperiences.map((expItem: any) => {
                        const isDotActive = expItem.id === activeExp.id;
                        return (
                          <button
                            key={expItem.id}
                            type="button"
                            onClick={() => setSelectedExpId(expItem.id)}
                            style={{
                              width: isDotActive ? '18px' : '7px',
                              height: '7px',
                              borderRadius: '9999px',
                              background: isDotActive ? '#0284c7' : '#cbd5e1',
                              border: 'none',
                              cursor: 'pointer',
                              padding: 0,
                              transition: 'all 0.25s ease'
                            }}
                          />
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (activeIdx + 1) % orbitExperiences.length;
                        setSelectedExpId(orbitExperiences[nextIdx].id);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '0.4rem 0.75rem',
                        borderRadius: '9999px',
                        background: '#0284c7',
                        border: '1px solid #0284c7',
                        color: '#ffffff',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)'
                      }}
                    >
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          );
        })()}
      </section>

      {/* =========================================================================
         9. CREDENTIALS, EDUCATION & AWARDS (Interactive Academic Journey & Trophy Cabinet)
         ========================================================================= */}
      <section id="credentials" style={{
        padding: '5rem 0 3rem 0',
        width: '100%',
        margin: '0 auto',
        position: 'relative'
      }}>
        {/* Section Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '3.5rem',
          maxWidth: '1240px',
          margin: '0 auto 3.5rem auto',
          padding: '0 1.5rem'
        }}>
          <span className="editorial-kicker">
            / Academic Foundations /
          </span>
          <h2 style={{
            fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
            fontWeight: 500,
            letterSpacing: '-0.025em',
            margin: 0,
            color: '#0f172a'
          }}>
            Education
          </h2>
          <p style={{
            color: '#64748b',
            fontSize: '1rem',
            margin: '0.65rem 0 0 0',
            fontWeight: 400
          }}>
            Formal academic background, institutional milestones, and core engineering competencies.
          </p>
        </div>

        {/* 1. Academic Journey (Interactive 3D FlipCards) */}
        <div style={{
          maxWidth: '860px',
          margin: '0 auto 4.5rem auto',
          padding: '0 1.5rem'
        }}>
          {/* Interactive Flip Cards Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
            gap: '2.5rem',
            justifyItems: 'center',
            alignItems: 'stretch'
          }}>
            {/* Card 1: Politeknik Negeri Malang (Academic Pass) */}
            <FlipCard
              width="100%"
              height={isMobile ? 440 : 460}
              radius={28}
              perspective={1200}
              background="transparent"
              color="#0f172a"
              shadowColor="#0284c7"
              shadowOpacity={0.12}
              glareOpacity={0.16}
              tiltMax={10}
              front={
                <div style={{
                  height: '100%',
                  borderRadius: '28px',
                  background: 'linear-gradient(150deg, #ffffff 0%, #f8fafc 55%, #f0f9ff 100%)',
                  border: '1.5px solid rgba(2, 132, 199, 0.25)',
                  padding: isMobile ? '1.65rem 1.35rem' : '2.2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  color: '#0f172a',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 20px 45px -12px rgba(2, 132, 199, 0.12), 0 4px 16px rgba(15, 23, 42, 0.04)'
                }}>
                  {/* Subtle Background Glow & Radial Watermark */}
                  <div style={{
                    position: 'absolute',
                    top: '-30%',
                    right: '-20%',
                    width: '260px',
                    height: '260px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(56, 189, 248, 0.12) 0%, rgba(56, 189, 248, 0) 70%)',
                    pointerEvents: 'none'
                  }} />

                  {/* Watermark Monogram */}
                  <span style={{
                    position: 'absolute',
                    bottom: '-15px',
                    right: '10px',
                    fontSize: '6.5rem',
                    fontWeight: 900,
                    color: 'rgba(15, 23, 42, 0.03)',
                    letterSpacing: '-0.05em',
                    lineHeight: 1,
                    userSelect: 'none',
                    pointerEvents: 'none'
                  }}>
                    POLINEMA
                  </span>

                  {/* Top Bar: Credential Header & Status Badge */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <div style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '12px',
                          background: '#e0f2fe',
                          border: '1px solid #bae6fd',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#0284c7'
                        }}>
                          <GraduationCap size={20} strokeWidth={2.2} />
                        </div>
                        <div>
                          <span style={{
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                            color: '#0284c7',
                            display: 'block'
                          }}>
                            Undergraduate Pass
                          </span>
                          <span style={{ fontSize: '0.62rem', color: '#64748b', letterSpacing: '0.04em' }}>
                            REG NO. 22417600
                          </span>
                        </div>
                      </div>

                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: '#15803d',
                        background: '#dcfce7',
                        border: '1px solid rgba(34, 197, 94, 0.3)',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '9999px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem'
                      }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#16a34a', boxShadow: '0 0 6px #16a34a' }} />
                        2022 – 2026
                      </span>
                    </div>

                    {/* Institution Title & Major */}
                    <h3 style={{
                      fontSize: '1.45rem',
                      fontWeight: 800,
                      color: '#0f172a',
                      margin: '0 0 0.35rem 0',
                      letterSpacing: '-0.02em'
                    }}>
                      Politeknik Negeri Malang
                    </h3>
                    <div style={{
                      fontSize: '0.96rem',
                      color: '#0284c7',
                      fontWeight: 600,
                      lineHeight: 1.45,
                      marginBottom: '1rem'
                    }}>
                      D4 Sistem Informasi Bisnis (Business Information Systems)
                    </div>

                    <p style={{
                      fontSize: '0.86rem',
                      color: '#475569',
                      lineHeight: 1.62,
                      margin: 0,
                      fontWeight: 400
                    }}>
                      Specialized in Software Engineering, Enterprise Database Systems, Business Process Modeling, and Web Application Architecture.
                    </p>
                  </div>

                  {/* Bottom Footer: Minimalist Interactive Hint */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '1.1rem',
                    borderTop: '1px solid #f1f5f9',
                    marginTop: '1.25rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#64748b', fontSize: '0.76rem', fontWeight: 600 }}>
                      <RotateCw size={13} color="#0284c7" />
                      <span>Click or drag to flip</span>
                    </div>
                    <span style={{
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: '#0284c7',
                      background: '#f0f9ff',
                      border: '1px solid #bae6fd',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px'
                    }}>
                      View Core Modules
                    </span>
                  </div>
                </div>
              }
              back={
                <div style={{
                  height: '100%',
                  borderRadius: '28px',
                  background: 'linear-gradient(150deg, #ffffff 0%, #f8fafc 55%, #f0f9ff 100%)',
                  border: '1.5px solid rgba(2, 132, 199, 0.25)',
                  padding: isMobile ? '1.65rem 1.35rem' : '2.2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  color: '#0f172a',
                  boxShadow: '0 20px 45px -12px rgba(2, 132, 199, 0.12), 0 4px 16px rgba(15, 23, 42, 0.04)'
                }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem' }}>
                      <span style={{
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        color: '#0284c7',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em'
                      }}>
                        Curriculum & Competencies
                      </span>
                      <span style={{
                        fontSize: '0.7rem',
                        color: '#475569',
                        background: '#f1f5f9',
                        padding: '0.15rem 0.55rem',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0'
                      }}>
                        GPA: High Standing
                      </span>
                    </div>

                    <h4 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.65rem 0', letterSpacing: '-0.02em' }}>
                      Core Technical Modules
                    </h4>
                    <p style={{ fontSize: '0.84rem', color: '#64748b', lineHeight: 1.55, margin: '0 0 1.25rem 0' }}>
                      Deep-dive curriculum covering enterprise application lifecycles, database normalization, and modern microservice paradigms.
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      {[
                        'Enterprise Database Systems',
                        'Web Architecture & API',
                        'Business Process (BPMN)',
                        'Fullstack Development',
                        'Systems Analysis',
                        'PostgreSQL & Supabase'
                      ].map((mod, mIdx) => (
                        <span 
                          key={mIdx}
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            padding: '0.35rem 0.75rem',
                            borderRadius: '9999px',
                            background: '#f0f9ff',
                            color: '#0284c7',
                            border: '1px solid #bae6fd'
                          }}
                        >
                          {mod}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '1.1rem',
                    borderTop: '1px solid #f1f5f9'
                  }}>
                    <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
                      Polinema (2022 – 2026)
                    </span>
                    <span style={{
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: '#0284c7'
                    }}>
                      Flip Back ↺
                    </span>
                  </div>
                </div>
              }
            />

            {/* Card 2: SMA Negeri 1 Malang (Academic Pass) */}
            <FlipCard
              width="100%"
              height={isMobile ? 440 : 460}
              radius={28}
              perspective={1200}
              background="transparent"
              color="#0f172a"
              shadowColor="#059669"
              shadowOpacity={0.12}
              glareOpacity={0.16}
              tiltMax={10}
              front={
                <div style={{
                  height: '100%',
                  borderRadius: '28px',
                  background: 'linear-gradient(150deg, #ffffff 0%, #f8fafc 55%, #f0fdf4 100%)',
                  border: '1.5px solid rgba(16, 185, 129, 0.25)',
                  padding: isMobile ? '1.65rem 1.35rem' : '2.2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  color: '#0f172a',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 20px 45px -12px rgba(16, 185, 129, 0.12), 0 4px 16px rgba(15, 23, 42, 0.04)'
                }}>
                  {/* Subtle Background Glow & Radial Watermark */}
                  <div style={{
                    position: 'absolute',
                    top: '-30%',
                    right: '-20%',
                    width: '260px',
                    height: '260px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(52, 211, 153, 0.12) 0%, rgba(52, 211, 153, 0) 70%)',
                    pointerEvents: 'none'
                  }} />

                  {/* Watermark Monogram */}
                  <span style={{
                    position: 'absolute',
                    bottom: '-15px',
                    right: '10px',
                    fontSize: '6.5rem',
                    fontWeight: 900,
                    color: 'rgba(15, 23, 42, 0.03)',
                    letterSpacing: '-0.05em',
                    lineHeight: 1,
                    userSelect: 'none',
                    pointerEvents: 'none'
                  }}>
                    MITREKA
                  </span>

                  {/* Top Bar: Credential Header & Status Badge */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <div style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '12px',
                          background: '#d1fae5',
                          border: '1px solid #a7f3d0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#059669'
                        }}>
                          <Landmark size={20} strokeWidth={2.2} />
                        </div>
                        <div>
                          <span style={{
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                            color: '#059669',
                            display: 'block'
                          }}>
                            Secondary Education Pass
                          </span>
                          <span style={{ fontSize: '0.62rem', color: '#64748b', letterSpacing: '0.04em' }}>
                            MITREKA SATATA
                          </span>
                        </div>
                      </div>

                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: '#475569',
                        background: '#f1f5f9',
                        border: '1px solid #e2e8f0',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '9999px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem'
                      }}>
                        2019 – 2022
                      </span>
                    </div>

                    {/* Institution Title & Major */}
                    <h3 style={{
                      fontSize: '1.45rem',
                      fontWeight: 800,
                      color: '#0f172a',
                      margin: '0 0 0.35rem 0',
                      letterSpacing: '-0.02em'
                    }}>
                      SMA Negeri 1 Malang
                    </h3>
                    <div style={{
                      fontSize: '0.96rem',
                      color: '#059669',
                      fontWeight: 600,
                      lineHeight: 1.45,
                      marginBottom: '1rem'
                    }}>
                      Mathematics & Natural Science (MIPA)
                    </div>

                    <p style={{
                      fontSize: '0.86rem',
                      color: '#475569',
                      lineHeight: 1.62,
                      margin: 0,
                      fontWeight: 400
                    }}>
                      Rigorous foundation in mathematics, analytical problem solving, and science curriculum at one of East Java's top academic high schools.
                    </p>
                  </div>

                  {/* Bottom Footer: Minimalist Interactive Hint */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '1.1rem',
                    borderTop: '1px solid #f1f5f9',
                    marginTop: '1.25rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#64748b', fontSize: '0.76rem', fontWeight: 600 }}>
                      <RotateCw size={13} color="#059669" />
                      <span>Click or drag to flip</span>
                    </div>
                    <span style={{
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: '#059669',
                      background: '#ecfdf5',
                      border: '1px solid #a7f3d0',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px'
                    }}>
                      View Foundation Areas
                    </span>
                  </div>
                </div>
              }
              back={
                <div style={{
                  height: '100%',
                  borderRadius: '28px',
                  background: 'linear-gradient(150deg, #ffffff 0%, #f8fafc 55%, #f0fdf4 100%)',
                  border: '1.5px solid rgba(16, 185, 129, 0.25)',
                  padding: isMobile ? '1.65rem 1.35rem' : '2.2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  color: '#0f172a',
                  boxShadow: '0 20px 45px -12px rgba(16, 185, 129, 0.12), 0 4px 16px rgba(15, 23, 42, 0.04)'
                }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem' }}>
                      <span style={{
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        color: '#059669',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em'
                      }}>
                        Academic Base
                      </span>
                      <span style={{
                        fontSize: '0.7rem',
                        color: '#475569',
                        background: '#f1f5f9',
                        padding: '0.15rem 0.55rem',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0'
                      }}>
                        Distinction Cohort
                      </span>
                    </div>

                    <h4 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.65rem 0', letterSpacing: '-0.02em' }}>
                      Foundation Areas
                    </h4>
                    <p style={{ fontSize: '0.84rem', color: '#64748b', lineHeight: 1.55, margin: '0 0 1.25rem 0' }}>
                      Early development of rigorous analytical thinking, competitive parliamentary debating, and computational mathematics.
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      {[
                        'Analytical Logic',
                        'Mathematical Modeling',
                        'Scientific Research',
                        'Public Speaking',
                        'English Debate'
                      ].map((mod, mIdx) => (
                        <span 
                          key={mIdx}
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            padding: '0.35rem 0.75rem',
                            borderRadius: '9999px',
                            background: '#ecfdf5',
                            color: '#059669',
                            border: '1px solid #a7f3d0'
                          }}
                        >
                          {mod}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '1.1rem',
                    borderTop: '1px solid #f1f5f9'
                  }}>
                    <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
                      SMAN 1 Malang (2019 – 2022)
                    </span>
                    <span style={{
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: '#059669'
                    }}>
                      Flip Back ↺
                    </span>
                  </div>
                </div>
              }
            />
          </div>
        </div>

        {/* 2. Honors & Awards: Full-Width Seamless 3D Circular Carousel (No Card Enclosure) */}
        <div style={{
          width: '100%',
          position: 'relative'
        }}>
          {/* Header & Subtitle */}
          <div style={{
            textAlign: 'center',
            maxWidth: '1240px',
            margin: isMobile ? '0 auto 0.5rem auto' : '0 auto 0.75rem auto',
            padding: '0 1.5rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
            <span className="editorial-kicker" style={{ marginBottom: '0.4rem', fontSize: isMobile ? '0.84rem' : '1.05rem' }}>
              / Honors & Accolades /
            </span>

            <h3 style={{
              fontSize: 'clamp(2rem, 4.2vw, 3.2rem)',
              fontWeight: 400,
              letterSpacing: '-0.025em',
              margin: '0 0 0.35rem 0',
              color: '#0f172a',
              lineHeight: 1.15
            }}>
              Competitive Trophies <span style={{ fontWeight: 300, color: '#94a3b8' }}>& Grants</span>
            </h3>
            <p style={{
              fontSize: 'clamp(0.92rem, 1.6vw, 1.05rem)',
              color: '#64748b',
              margin: 0,
              maxWidth: '580px',
              lineHeight: 1.5
            }}>
              Recognitions across national and international competitions, social grants, and leadership initiatives.
            </p>
          </div>

          {/* Full-Width Interactive 3D Circular Carousel Ring */}
          <div style={{
            width: '100vw',
            position: 'relative',
            left: '50%',
            right: '50%',
            marginLeft: '-50vw',
            marginRight: '-50vw',
            height: isMobile ? '350px' : '490px',
            overflow: 'hidden'
          }}>
            <CircularCarousel
              className="circular-carousel-showcase"
              items={[
                {
                  src: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=900&q=80&auto=format&fit=crop',
                  alt: 'Mandala Pure Love Most Inspiring Community Empowerment',
                  title: '"Mandala Pure Love" Initiative',
                  subtitle: 'Djarum Beasiswa Plus (2026) • National Winner'
                },
                {
                  src: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900&q=80&auto=format&fit=crop',
                  alt: 'Innovillage Top 180 for Brewtech',
                  title: 'Top 180 for Brewtech',
                  subtitle: 'Telkom Indonesia / Innovillage (2026) • Social Venture Grant'
                },
                {
                  src: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=900&q=80&auto=format&fit=crop',
                  alt: '2nd Runner Up - IT Poly Debate Cup',
                  title: '2nd Runner Up — Debate Cup',
                  subtitle: 'IT Debate Society (2024) • National Parliamentary Debate'
                },
                {
                  src: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=900&q=80&auto=format&fit=crop',
                  alt: 'Finalis Desain Poster Infografis 4C',
                  title: 'Finalis Desain Infografis 4C',
                  subtitle: 'Universitas Brawijaya (2024) • National Design Contest'
                },
                {
                  src: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=900&q=80&auto=format&fit=crop',
                  alt: '2nd Best Novice Team - International Debate',
                  title: '2nd Best Novice Team — Debate',
                  subtitle: 'PPI Taiwan Open Debate (2023) • International Competition'
                }
              ]}
              preset="cylinder"
              intro={isMobile ? 'none' : 'rise'}
              scaleMode="fill"
              curve={0}
              cardWidth={isMobile ? 220 : 390}
              aspectRatio={isMobile ? 1.25 : 1.42}
              spread={isMobile ? 1.15 : 1.45}
              speed={10}
              gap={isMobile ? 14 : 36}
              autoplay="drift"
              fadeColor="#ffffff"
              innerShade={0.16}
              depthFade={0.28}
              cornerRadius={18}
              captions={true}
            />
          </div>
        </div>
      </section>
      {/* =========================================================================
         10. MEDIUM ARTICLES (Integrated from previous website)
         ========================================================================= */}
      <section id="articles" style={{
        padding: '5rem 1.5rem',
        maxWidth: '1240px',
        margin: '0 auto'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <span className="editorial-kicker">
            / Writings & Thoughts /
          </span>
          <h2 style={{
            fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
            fontWeight: 400,
            letterSpacing: '-0.025em',
            margin: 0,
            color: '#0f172a'
          }}>
            Articles & Publications
          </h2>
          <p style={{
            fontSize: 'clamp(1rem, 1.8vw, 1.15rem)',
            color: '#64748b',
            maxWidth: '600px',
            margin: '0.75rem auto 0 auto',
            lineHeight: 1.6
          }}>
            Essays and reflections on technology, governance, human connection, and personal growth.
          </p>
        </div>

        <MediumArticles username={mediumUsername} title="Articles & Publications" />
      </section>

      {/* =========================================================================
         11. CTA BANNER WITH 3D WAVES
         ========================================================================= */}
      <section id="contact" className="cta-banner-wrapper" style={{
        padding: '3rem 1.5rem',
        maxWidth: '1380px',
        margin: '0 auto'
      }}>
        <div className="cta-banner-box" style={{
          borderRadius: '36px',
          padding: '5rem 2rem',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: 'radial-gradient(ellipse at center, #7dd3fc 0%, #38bdf8 35%, #0284c7 100%)',
          boxShadow: '0 30px 60px -15px rgba(14, 165, 233, 0.4)'
        }}>
          {/* 3D Wave Particle Canvas */}
          <SkyWaves3D />

          <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h2 className="cta-headline" style={{
              fontSize: 'clamp(2.3rem, 5.2vw, 4.1rem)',
              fontWeight: 500,
              letterSpacing: '-0.03em',
              margin: 0,
              color: '#0f172a',
              lineHeight: 1.08,
              maxWidth: '820px'
            }}>
              Have a project in mind? Let's build something useful.
            </h2>

            <p style={{
              fontSize: '1.02rem',
              color: '#0f172a',
              maxWidth: '620px',
              marginTop: '1.25rem',
              marginBottom: '2.25rem',
              lineHeight: 1.6,
              fontWeight: 400
            }}>
              Available for freelance projects, contract-based development, and collaborations with startups and agencies—covering full-stack web applications, internal business tools, dashboards, and AI integration.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', justifyContent: 'center', alignItems: 'center' }}>
              <a
                href={`https://wa.me/${whatsapp}?text=Hi%20Hilman,%20I'd%20like%20to%20discuss%20a%20project`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.9rem 2rem',
                  borderRadius: '9999px',
                  background: '#0f172a',
                  color: '#ffffff',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  boxShadow: '0 10px 25px rgba(15, 23, 42, 0.3)',
                  transition: 'transform 0.2s'
                }}
              >
                <MessageCircle size={17} />
                <span>Start a Conversation</span>
              </a>
              <a
                href={`mailto:${email}?subject=Project%20Inquiry`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.9rem 1.85rem',
                  borderRadius: '9999px',
                  background: 'rgba(255, 255, 255, 0.92)',
                  color: '#0f172a',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
                  transition: 'transform 0.2s'
                }}
              >
                <Mail size={17} />
                <span>Send an Email</span>
              </a>
              <button
                type="button"
                onClick={() => setInquiryOpen((prev) => !prev)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.9rem 1.75rem',
                  borderRadius: '9999px',
                  background: 'rgba(255, 255, 255, 0.24)',
                  border: '1px solid rgba(15, 23, 42, 0.18)',
                  color: '#0f172a',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  backdropFilter: 'blur(8px)',
                  transition: 'transform 0.2s'
                }}
              >
                <Sparkles size={16} />
                <span>{inquiryOpen ? 'Hide Brief Form' : 'Quick Project Brief'}</span>
              </button>
            </div>

            {inquiryOpen && (
              <form
                onSubmit={handleInquirySubmit}
                style={{
                  marginTop: '1.75rem',
                  width: '100%',
                  maxWidth: '560px',
                  background: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '20px',
                  padding: '1.5rem',
                  textAlign: 'left',
                  boxShadow: '0 20px 40px rgba(15, 23, 42, 0.15)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                }}
              >
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={inquiryHoneypot}
                  onChange={(e) => setInquiryHoneypot(e.target.value)}
                  style={{ display: 'none' }}
                  aria-hidden="true"
                />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                  <input
                    required
                    placeholder="Your Name"
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.88rem', color: '#0f172a', background: '#fff' }}
                  />
                  <input
                    type="email"
                    required
                    placeholder="Your Email"
                    value={inquiryEmail}
                    onChange={(e) => setInquiryEmail(e.target.value)}
                    style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.88rem', color: '#0f172a', background: '#fff' }}
                  />
                </div>
                <input
                  placeholder="Estimated Budget / Timeline (optional, e.g. $800 / 2 weeks)"
                  value={inquiryBudget}
                  onChange={(e) => setInquiryBudget(e.target.value)}
                  style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.88rem', color: '#0f172a', background: '#fff' }}
                />
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  placeholder="Briefly describe what you'd like to build..."
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.88rem', color: '#0f172a', background: '#fff', resize: 'vertical' }}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <button
                    type="submit"
                    disabled={inquirySending}
                    style={{
                      padding: '0.72rem 1.4rem',
                      borderRadius: '9999px',
                      background: '#0f172a',
                      color: '#fff',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      border: 'none',
                      cursor: 'pointer',
                      opacity: inquirySending ? 0.6 : 1,
                    }}
                  >
                    {inquirySending ? 'Sending...' : 'Send Project Brief'}
                  </button>
                  {inquiryResult?.ok && (
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#047857' }}>
                      Received! Hilman will reply shortly.
                    </span>
                  )}
                  {inquiryResult?.error && (
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#be123c' }}>
                      {inquiryResult.error}
                    </span>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
      </main>

      {/* =========================================================================
         12. FOOTER NAVIGATION & GIANT WATERMARK NAME
         ========================================================================= */}
      <footer style={{
        padding: '2.5rem 1.5rem 0 1.5rem',
        maxWidth: '1380px',
        margin: '0 auto',
        overflow: 'hidden'
      }}>
        <div className="footer-nav-row" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
          paddingBottom: '3rem',
          borderBottom: '1px solid #f1f5f9'
        }}>
          <div className="footer-links-wrap" style={{ display: 'flex', gap: '1.75rem', flexWrap: 'wrap' }}>
            <Link href="/" style={{ color: '#0f172a', fontWeight: 500, textDecoration: 'none', fontSize: '0.85rem' }}>Home</Link>
            <a href="#works" style={{ color: '#64748b', fontWeight: 500, textDecoration: 'none', fontSize: '0.85rem' }}>Works</a>
            <a href="#about" style={{ color: '#64748b', fontWeight: 500, textDecoration: 'none', fontSize: '0.85rem' }}>About</a>
            <a href="#services" style={{ color: '#64748b', fontWeight: 500, textDecoration: 'none', fontSize: '0.85rem' }}>Services</a>
            <a href="#skills" style={{ color: '#64748b', fontWeight: 500, textDecoration: 'none', fontSize: '0.85rem' }}>Skills</a>
            <a href="#experience" style={{ color: '#64748b', fontWeight: 500, textDecoration: 'none', fontSize: '0.85rem' }}>Experience</a>
            <a href="#contact" style={{ color: '#64748b', fontWeight: 500, textDecoration: 'none', fontSize: '0.85rem' }}>Contact</a>
          </div>

          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            © {new Date().getFullYear()} {name}. All rights reserved.
          </span>
        </div>

        {/* Massive Display Watermark Name Spanning Bottom Edge */}
        <div className="footer-watermark-wrap" style={{
          textAlign: 'center',
          padding: '2.5rem 0 0 0',
          userSelect: 'none',
          pointerEvents: 'none',
          overflow: 'hidden',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <span 
            className="editorial-serif-italic footer-watermark-text"
            style={{
              fontSize: 'clamp(4.2rem, 13vw, 13.5rem)',
              lineHeight: 0.85,
              color: '#0f172a',
              display: 'inline-block',
              whiteSpace: 'nowrap',
              letterSpacing: '-0.02em',
              fontWeight: 400
            }}
          >
            {name}
          </span>
        </div>
      </footer>

      {/* =========================================================================
         PROJECT DETAIL & MULTI-IMAGE GALLERY LIGHTBOX MODAL
         ========================================================================= */}
      <AnimatePresence>
        {selectedProject && (() => {
          const projectGallery: string[] = Array.isArray(selectedProject.gallery) && selectedProject.gallery.length > 0
            ? selectedProject.gallery
            : [selectedProject.image || selectedProject.coverImage].filter(Boolean);
          const currentImg = projectGallery[activeModalImageIndex] || projectGallery[0] || selectedProject.image || selectedProject.coverImage;
          const youtubeEmbed = getYoutubeEmbedUrl(selectedProject.videoUrl);

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.82)',
                backdropFilter: 'blur(12px)',
                zIndex: 99999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: isMobile ? '0.75rem 0.5rem' : '1.5rem'
              }}
              onClick={() => setSelectedProject(null)}
            >
              <motion.div
                className="project-gallery-modal"
                initial={{ scale: 0.94, y: 25, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.94, y: 25, opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={(e) => e.stopPropagation()}
                style={{
                  background: '#ffffff',
                  borderRadius: isMobile ? '20px' : '28px',
                  maxWidth: '960px',
                  width: '100%',
                  maxHeight: isMobile ? '94vh' : '92vh',
                  overflowY: 'auto',
                  position: 'relative',
                  boxShadow: '0 30px 80px rgba(0,0,0,0.4)',
                  padding: isMobile ? '1.35rem 1.15rem' : '2.5rem'
                }}
              >
                {/* Close Button */}
                <button
                  onClick={() => setSelectedProject(null)}
                  style={{
                    position: 'absolute',
                    top: isMobile ? '0.85rem' : '1.5rem',
                    right: isMobile ? '0.85rem' : '1.5rem',
                    background: '#f1f5f9',
                    border: 'none',
                    borderRadius: '50%',
                    width: isMobile ? '34px' : '40px',
                    height: isMobile ? '34px' : '40px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0f172a',
                    zIndex: 20,
                    transition: 'all 0.2s ease'
                  }}
                  title="Close modal"
                >
                  <X size={isMobile ? 18 : 20} />
                </button>

                {/* Top Badges */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  marginBottom: '0.85rem',
                  flexWrap: 'wrap',
                  paddingRight: isMobile ? '2.8rem' : '3.5rem'
                }}>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: '#0284c7',
                    background: '#e0f2fe',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '9999px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em'
                  }}>
                    {selectedProject.displayCategory || selectedProject.category || 'Project'}
                  </span>
                  {selectedProject.role && (
                    <span style={{
                      fontSize: '0.75rem',
                      background: '#f1f5f9',
                      color: '#475569',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      fontWeight: 600
                    }}>
                      Role: {selectedProject.role}
                    </span>
                  )}
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8', marginLeft: 'auto' }}>
                    Year: {selectedProject.year || '2025'}
                  </span>
                </div>

                {/* Title & Subtitle */}
                <h2 style={{
                  fontSize: 'clamp(1.5rem, 3vw, 2.1rem)',
                  fontWeight: 700,
                  color: '#0f172a',
                  margin: '0 0 0.5rem 0',
                  lineHeight: 1.25
                }}>
                  {selectedProject.title}
                </h2>
                {selectedProject.subtitle && (
                  <p style={{ fontSize: '0.95rem', color: '#0284c7', fontWeight: 600, margin: '0 0 1.5rem 0' }}>
                    {selectedProject.subtitle}
                  </p>
                )}

                {/* =======================================================
                    MEDIA VIEWER (Video Player or Multi-Image Lightbox)
                    ======================================================= */}
                {youtubeEmbed ? (
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '16/9',
                    borderRadius: '20px',
                    overflow: 'hidden',
                    marginBottom: '1.5rem',
                    background: '#000000',
                    boxShadow: '0 15px 35px rgba(0,0,0,0.15)'
                  }}>
                    <div className={`media-skeleton-container ${!isModalMediaLoading ? 'is-hidden' : ''}`}>
                      <div className="media-skeleton-wave" />
                      <div className="media-skeleton-badge">
                        <div className="media-skeleton-icon-disc">
                          <Play size={24} style={{ marginLeft: '3px' }} />
                        </div>
                        <div className="media-skeleton-label">
                          Loading Video Player...
                        </div>
                        <div className="media-skeleton-bar-wrap">
                          <div className="media-skeleton-bar-fill" />
                        </div>
                      </div>
                    </div>
                    <iframe
                      key={`modal-yt-${selectedProject.id || selectedProject.slug}`}
                      src={youtubeEmbed}
                      title={selectedProject.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      onLoad={() => setIsModalMediaLoading(false)}
                      style={{ width: '100%', height: '100%', border: 'none' }}
                    />
                  </div>
                ) : projectGallery.length > 0 ? (
                  <div style={{ marginBottom: '1.75rem' }}>
                    {/* Main High-Res Image Viewport */}
                    <div style={{
                      position: 'relative',
                      width: '100%',
                      height: isMobile ? 'clamp(240px, 45vh, 380px)' : 'clamp(340px, 55vh, 520px)',
                      borderRadius: '20px',
                      overflow: 'hidden',
                      background: '#090d16',
                      boxShadow: '0 15px 35px rgba(0,0,0,0.12)'
                    }}>
                      <div className={`media-skeleton-container ${!isModalMediaLoading ? 'is-hidden' : ''}`}>
                        <div className="media-skeleton-wave" />
                        <div className="media-skeleton-badge">
                          <div className="media-skeleton-icon-disc">
                            <ImageIcon size={24} />
                          </div>
                          <div className="media-skeleton-label">
                            Loading Screenshot...
                          </div>
                          <div className="media-skeleton-bar-wrap">
                            <div className="media-skeleton-bar-fill" />
                          </div>
                        </div>
                      </div>

                      {/* Scrollable Image Track */}
                      <div
                        ref={modalScrollRef}
                        onScroll={handleModalScroll}
                        className="expanded-media-scroll-viewport"
                        style={{
                          width: '100%',
                          height: '100%',
                          overflowY: 'auto',
                          overflowX: 'hidden',
                          WebkitOverflowScrolling: 'touch',
                          overscrollBehaviorY: 'contain',
                          scrollBehavior: 'smooth',
                          touchAction: 'pan-y',
                          position: 'relative'
                        }}
                      >
                        <img
                          key={`modal-img-${currentImg}`}
                          src={currentImg}
                          alt={`${selectedProject.title} screenshot ${activeModalImageIndex + 1}`}
                          onLoad={handleModalImageLoad}
                          style={{
                            width: '100%',
                            height: 'auto',
                            minHeight: '100%',
                            display: 'block',
                            objectFit: 'cover',
                            objectPosition: 'top center'
                          }}
                        />
                      </div>

                      {/* Scroll Page / Back to Top Action Indicator Button in Modal */}
                      {isModalScrollable && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (modalScrollRef.current) {
                              if (hasModalScrolled) {
                                modalScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
                              } else {
                                modalScrollRef.current.scrollBy({
                                  top: modalScrollRef.current.clientHeight * 0.8,
                                  behavior: 'smooth'
                                });
                              }
                            }
                          }}
                          title={hasModalScrolled ? "Back to top of mockup" : "Scroll to inspect full design"}
                          style={{
                            position: 'absolute',
                            bottom: '1rem',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            background: hasModalScrolled ? 'rgba(2, 132, 199, 0.92)' : 'rgba(15, 23, 42, 0.85)',
                            backdropFilter: 'blur(8px)',
                            color: '#ffffff',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            padding: '0.3rem 0.85rem',
                            borderRadius: '9999px',
                            border: hasModalScrolled ? '1px solid rgba(56, 189, 248, 0.5)' : '1px solid rgba(255,255,255,0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            cursor: 'pointer',
                            zIndex: 10,
                            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                            transition: 'all 0.25s ease'
                          }}
                        >
                          <span>{hasModalScrolled ? '↑ Back to Top' : '↕ Scroll Page'}</span>
                        </button>
                      )}

                      {/* Navigation Arrows (if > 1 image) */}
                      {projectGallery.length > 1 && (
                        <>
                          <button
                            onClick={() => setActiveModalImageIndex((prev) => (prev > 0 ? prev - 1 : projectGallery.length - 1))}
                            style={{
                              position: 'absolute',
                              left: isMobile ? '0.5rem' : '1rem',
                              top: '50%',
                              transform: 'translateY(-50%)',
                              background: 'rgba(15, 23, 42, 0.75)',
                              backdropFilter: 'blur(6px)',
                              border: '1px solid rgba(255,255,255,0.2)',
                              borderRadius: '50%',
                              width: isMobile ? '36px' : '44px',
                              height: isMobile ? '36px' : '44px',
                              color: '#ffffff',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s ease'
                            }}
                            title="Previous image"
                          >
                            <ChevronLeft size={isMobile ? 18 : 24} />
                          </button>

                          <button
                            onClick={() => setActiveModalImageIndex((prev) => (prev < projectGallery.length - 1 ? prev + 1 : 0))}
                            style={{
                              position: 'absolute',
                              right: isMobile ? '0.5rem' : '1rem',
                              top: '50%',
                              transform: 'translateY(-50%)',
                              background: 'rgba(15, 23, 42, 0.75)',
                              backdropFilter: 'blur(6px)',
                              border: '1px solid rgba(255,255,255,0.2)',
                              borderRadius: '50%',
                              width: isMobile ? '36px' : '44px',
                              height: isMobile ? '36px' : '44px',
                              color: '#ffffff',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s ease'
                            }}
                            title="Next image"
                          >
                            <ChevronRight size={isMobile ? 18 : 24} />
                          </button>

                          {/* Image Counter Badge */}
                          <div style={{
                            position: 'absolute',
                            bottom: '1rem',
                            right: '1rem',
                            background: 'rgba(15, 23, 42, 0.8)',
                            backdropFilter: 'blur(8px)',
                            color: '#ffffff',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            padding: '0.35rem 0.85rem',
                            borderRadius: '9999px',
                            border: '1px solid rgba(255,255,255,0.15)'
                          }}>
                            {activeModalImageIndex + 1} / {projectGallery.length}
                          </div>
                        </>
                      )}

                      {/* Fullscreen view link */}
                      <a
                        href={currentImg}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          position: 'absolute',
                          top: '1rem',
                          left: '1rem',
                          background: 'rgba(15, 23, 42, 0.75)',
                          backdropFilter: 'blur(8px)',
                          color: '#ffffff',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          padding: '0.35rem 0.75rem',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          textDecoration: 'none',
                          border: '1px solid rgba(255,255,255,0.15)'
                        }}
                        title="View Full Resolution"
                      >
                        <Maximize2 size={12} />
                        <span>HD View</span>
                      </a>
                    </div>

                    {/* Thumbnail Carousel Bar */}
                    {projectGallery.length > 1 && (
                      <div style={{
                        display: 'flex',
                        gap: '0.65rem',
                        overflowX: 'auto',
                        padding: '0.85rem 0.25rem 0.25rem 0.25rem',
                        scrollbarWidth: 'thin'
                      }}>
                        {projectGallery.map((img: string, idx: number) => {
                          const isActiveThumb = activeModalImageIndex === idx;
                          return (
                            <button
                              key={idx}
                              onClick={() => setActiveModalImageIndex(idx)}
                              style={{
                                flexShrink: 0,
                                width: '76px',
                                height: '54px',
                                borderRadius: '10px',
                                overflow: 'hidden',
                                border: isActiveThumb ? '2.5px solid #0284c7' : '1.5px solid #e2e8f0',
                                opacity: isActiveThumb ? 1 : 0.55,
                                transform: isActiveThumb ? 'scale(1.05)' : 'none',
                                transition: 'all 0.2s ease',
                                cursor: 'pointer',
                                padding: 0,
                                background: '#0f172a'
                              }}
                            >
                              <img
                                src={img}
                                alt={`Thumbnail ${idx + 1}`}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Description */}
                {/* Case Study Breakdown */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ fontSize: '0.86rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 0.75rem 0' }}>
                    Case Study
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {(selectedProject.description || selectedProject.desc || selectedProject.subtitle || '')
                      .split('\n')
                      .filter((line: string) => line.trim().length > 0)
                      .map((line: string, idx: number) => {
                        const match = line.match(/^(Overview|Problem|My Contribution|Implementation|Outcome):\s*(.*)$/i);
                        if (match) {
                          return (
                            <p key={idx} style={{ fontSize: '0.98rem', color: '#1e293b', lineHeight: 1.65, margin: 0 }}>
                              <strong style={{ color: '#0f172a', fontWeight: 700 }}>{match[1]}:</strong>{' '}
                              {match[2]}
                            </p>
                          );
                        }
                        return (
                          <p key={idx} style={{ fontSize: '0.98rem', color: '#1e293b', lineHeight: 1.65, margin: 0 }}>
                            {line}
                          </p>
                        );
                      })}
                  </div>
                </div>

                {/* Key Outcome */}
                {selectedProject.outcome && (
                  <div style={{
                    background: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    padding: '1.25rem 1.35rem',
                    borderRadius: '16px',
                    marginBottom: '1.5rem'
                  }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#16a34a', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.4rem', letterSpacing: '0.04em' }}>
                      <CheckCircle2 size={18} />
                      Key Outcome
                    </span>
                    <p style={{ fontSize: '0.96rem', color: '#15803d', lineHeight: 1.6, margin: 0, fontWeight: 500 }}>
                      {selectedProject.outcome}
                    </p>
                  </div>
                )}

                {/* Stack & Architecture */}
                {selectedProject.stack && (
                  <div style={{ marginBottom: '2rem' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.65rem' }}>
                      Technology Stack & Architecture
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
                      {selectedProject.stack.split('·').map((tech: string, i: number) => (
                        <span
                          key={i}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.45rem',
                            fontSize: '0.84rem',
                            color: '#0f172a',
                            background: '#ffffff',
                            border: '1px solid #cbd5e1',
                            padding: '0.38rem 0.8rem',
                            borderRadius: '8px',
                            fontWeight: 650,
                            boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                            transition: 'all 0.2s ease'
                          }}
                          className="tech-stack-chip"
                          title={tech.trim()}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, width: 17, height: 17 }}>
                            {getTechIcon(tech)}
                          </span>
                          <span>{tech.trim()}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons Row */}
                <div style={{
                  display: 'flex',
                  flexDirection: isMobile ? 'column' : 'row',
                  alignItems: isMobile ? 'stretch' : 'center',
                  gap: isMobile ? '0.65rem' : '1rem',
                  paddingTop: '1.5rem',
                  borderTop: '1px solid #f1f5f9',
                  flexWrap: 'wrap'
                }}>
                  {selectedProject.link && (
                    <a
                      href={selectedProject.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.55rem',
                        padding: '0.85rem 1.65rem',
                        borderRadius: '9999px',
                        background: '#0284c7',
                        color: '#ffffff',
                        fontSize: '0.92rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        width: isMobile ? '100%' : 'auto',
                        textAlign: 'center',
                        boxShadow: '0 4px 14px rgba(2, 132, 199, 0.25)'
                      }}
                    >
                      <ExternalLink size={17} />
                      <span>Visit Live Website</span>
                    </a>
                  )}

                  {selectedProject.videoUrl && (
                    <a
                      href={selectedProject.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.55rem',
                        padding: '0.85rem 1.65rem',
                        borderRadius: '9999px',
                        background: '#ef4444',
                        color: '#ffffff',
                        fontSize: '0.92rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        width: isMobile ? '100%' : 'auto',
                        textAlign: 'center',
                        boxShadow: '0 4px 14px rgba(239, 68, 68, 0.25)'
                      }}
                    >
                      <Play size={17} fill="#ffffff" />
                      <span>Watch on YouTube</span>
                    </a>
                  )}

                  <a
                    href={`https://wa.me/${whatsapp}?text=Hi%20Hilman,%20I'm%20interested%20in%20discussing%20${encodeURIComponent(selectedProject.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.55rem',
                      padding: '0.85rem 1.65rem',
                      borderRadius: '9999px',
                      background: '#0f172a',
                      color: '#ffffff',
                      fontSize: '0.92rem',
                      fontWeight: 700,
                      width: isMobile ? '100%' : 'auto',
                      textAlign: 'center',
                      textDecoration: 'none'
                    }}
                  >
                    <MessageCircle size={17} />
                    <span>Discuss on WhatsApp</span>
                  </a>

                  <button
                    onClick={() => setSelectedProject(null)}
                    style={{
                      marginLeft: isMobile ? 0 : 'auto',
                      width: isMobile ? '100%' : 'auto',
                      justifyContent: 'center',
                      padding: '0.85rem 1.4rem',
                      borderRadius: '9999px',
                      background: '#f8fafc',
                      color: '#475569',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
