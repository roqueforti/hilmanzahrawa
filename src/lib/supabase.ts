import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseUrl.startsWith('https://') && 
  supabaseAnonKey && 
  !supabaseUrl.includes('your-project-ref')
);

// Client-side & anonymous read/write client
export const supabase = createClient(
  supabaseUrl || 'https://placeholder-url.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);

// Server-side admin client (with elevated privileges if service role key provided)
export const supabaseAdmin = createClient(
  supabaseUrl || 'https://placeholder-url.supabase.co',
  supabaseServiceKey || 'placeholder-service-key',
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

// Default fallback data when Supabase is not yet populated
export const fallbackPortfolioData = {
  projects: [
    {
      id: "c8e192a0-4819-4cb5-b467-9d7a2f1b0a11",
      _id: "c8e192a0-4819-4cb5-b467-9d7a2f1b0a11",
      title: "CertiMatch — AI & NLP Certification Matching System",
      subtitle: "Undergraduate Research Thesis — Hilman Zahrawa Budiarto",
      year: "2026",
      role: "Lead Fullstack & NLP Engineer",
      category: "NLP & AI System",
      categoryTab: "web",
      displayCategory: "NLP & AI System",
      slug: "certimatch",
      tags: ["Next.js 16", "Python", "NLP", "Sentence Transformers", "Prisma", "Tailwind CSS", "Shadcn UI"],
      description: "Overview: CertiMatch is an AI-assisted certification matching platform that parses PDF competency certificates and maps them against national and international professional standards, including Adobe Certified Professional, Autodesk Certified User, Microsoft Office Specialist, Cisco CCST, and Unity.\nProblem: Academic programs and talent evaluators often compare student or candidate certificates against competency frameworks manually, which is slow and inconsistent across different certificate formats.\nMy Contribution: Designed and built the full-stack web application, PDF text-extraction workflow, NLP matching pipeline, and admin review dashboard.\nImplementation: Built with Next.js 16 (App Router), TypeScript, Tailwind CSS, Shadcn UI, and Prisma on the web side, paired with a Python NLP service using NLTK, Sentence Transformers (all-MiniLM-L6-v2), and Cosine Similarity.\nOutcome: Replaced manual spreadsheet comparison with automated semantic similarity scoring and an auditable review history for evaluators.",
      image: "/projects/certimatch/home.webp",
      image_url: "/projects/certimatch/home.webp",
      coverImage: "/projects/certimatch/home.webp",
      gallery: [
        "/projects/certimatch/home.webp",
        "/projects/certimatch/history.webp",
        "/projects/certimatch/admin.webp",
        "/projects/certimatch/login.webp"
      ],
      link: "https://github.com/roqueforti/Skripsi-Hilman-Zahrawa-Budiarto",
      videoUrl: null,
      deviceType: "desktop",
      featured: true,
      stack: "Next.js 16 (App Router) · Python · Sentence Transformers · NLTK · Prisma · Tailwind CSS · Shadcn UI",
      outcome: "Automated PDF certificate parsing and semantic matching against competency benchmarks with a reviewable audit log.",
      sort_order: 1
    },
    {
      id: "d9f283b1-5920-4dc6-c578-0e8b3f2c1b22",
      _id: "d9f283b1-5920-4dc6-c578-0e8b3f2c1b22",
      title: "LAYARPAL — Official E-Office & Digital Correspondence Platform",
      subtitle: "PT PAL Indonesia (Persero) — Defense & Naval Shipyard",
      year: "2026",
      role: "Fullstack Developer & Lead Engineer",
      category: "GovTech & E-Office",
      categoryTab: "web",
      displayCategory: "GovTech & E-Office",
      slug: "persuratan-pal",
      tags: ["Laravel 12", "Livewire 4.3", "Tailwind CSS 4", "DomPDF", "SQLite/MySQL", "E-Office"],
      description: "Overview: LAYARPAL is an internal enterprise digital correspondence (E-Office) platform developed for PT PAL Indonesia (Persero) to manage official document drafting, routing, and verification.\nProblem: Paper-based and decentralized letter drafting created approval bottlenecks, inconsistent formatting across document categories, and risk of duplicate document numbers.\nMy Contribution: Contributed to full-stack feature development, role-based approval workflows, split-screen live document preview, automated numbering logic, QR verification, and the integrated ID card studio.\nImplementation: Built with Laravel 12, Livewire 4.3, Tailwind CSS 4, DomPDF, QR code verification, and SQLite/MySQL supporting four statutory document categories and both online approval and batch offline workflows.\nOutcome: Standardized official correspondence formatting, enforced collision-free document numbering, and enabled verifiable digital signatures across departments.",
      image: "/projects/persuratan-pal/letter-live-preview.webp",
      image_url: "/projects/persuratan-pal/letter-live-preview.webp",
      coverImage: "/projects/persuratan-pal/letter-live-preview.webp",
      gallery: [
        "/projects/persuratan-pal/letter-live-preview.webp",
        "/projects/persuratan-pal/id-card-studio.webp",
        "/projects/persuratan-pal/approval-stepper.webp",
        "/projects/persuratan-pal/letter-catalog.webp",
        "/projects/persuratan-pal/dashboard-staff.webp"
      ],
      link: "https://github.com/roqueforti/persuratan-pal",
      videoUrl: null,
      deviceType: "desktop",
      featured: true,
      stack: "Laravel 12 · Livewire 4.3 · Tailwind CSS 4 · DomPDF · QR Engine · SQLite/MySQL",
      outcome: "Structured multi-tier document approvals and collision-free automated numbering for enterprise correspondence.",
      sort_order: 2
    },
    {
      id: "e5a198c3-7142-4dc6-b578-0e8b3f2c3d55",
      _id: "e5a198c3-7142-4dc6-b578-0e8b3f2c3d55",
      title: "LSP PAL — Maritime & Defense Professional Certification Body Platform",
      subtitle: "PT PAL Indonesia (Persero) — Lembaga Sertifikasi Profesi (BNSP)",
      year: "2026",
      role: "Lead Fullstack Developer & System Architect",
      category: "GovTech & Certification",
      categoryTab: "web",
      displayCategory: "GovTech & Certification",
      slug: "lsp-pal",
      tags: ["Laravel 13", "Livewire", "Tailwind CSS", "BNSP Standards", "SQLite/MySQL", "E-Office"],
      description: "Overview: LSP PAL is a digital professional certification platform for PT PAL Indonesia's BNSP-licensed certification body (LSP P-2), supporting maritime, welding, machinery, NDT inspection, and safety assessments.\nProblem: Managing candidate portfolios (FR.APL-01/02), assessor assignments, competency matrices, official LSP correspondence, and corporate billing across separate manual files made audit tracking difficult.\nMy Contribution: Collaborated on the system architecture and implemented multi-role workspaces, assessment event workflows, competency unit mapping, and automated document generation.\nImplementation: Built with Laravel 13, Livewire, Tailwind CSS, DomPDF, and SQLite/MySQL aligned with BNSP SKKNI assessment standards.\nOutcome: Unified candidate registration, assessor evaluation, provisional graduation decree (SKL) generation, and corporate billing into a single traceable workflow.",
      image: "/projects/lsp-pal/portal-homepage.webp",
      image_url: "/projects/lsp-pal/portal-homepage.webp",
      coverImage: "/projects/lsp-pal/portal-homepage.webp",
      gallery: [
        "/projects/lsp-pal/portal-homepage.webp",
        "/projects/lsp-pal/skema-katalog.webp",
        "/projects/lsp-pal/admin-dashboard.webp",
        "/projects/lsp-pal/persuratan-mandiri.webp",
        "/projects/lsp-pal/event-asesmen.webp",
        "/projects/lsp-pal/master-skema.webp"
      ],
      link: "https://github.com/angelaudia/lsp-pal",
      videoUrl: null,
      deviceType: "desktop",
      featured: true,
      stack: "Laravel 13 · Livewire · Tailwind CSS · SQLite/MySQL · DomPDF · BNSP SKKNI Standards",
      outcome: "Consolidated candidate assessment, assessor workflows, and official SKL document generation into one traceable platform.",
      sort_order: 3
    },
    {
      id: "ea0394c2-6031-4ed7-d689-1f9c403d2c33",
      _id: "ea0394c2-6031-4ed7-d689-1f9c403d2c33",
      title: "PALKA — Corporate Learning & Development Ecosystem",
      subtitle: "PT PAL Indonesia (Persero) — Human Capital & Training",
      year: "2026",
      role: "Fullstack Developer & System Architect",
      category: "Corporate L&D & EdTech",
      categoryTab: "web",
      displayCategory: "Corporate L&D & EdTech",
      slug: "learning-development-system",
      tags: ["Laravel", "PHP 8.3", "PostgreSQL", "Tailwind CSS", "Blade", "Vite", "LDNA"],
      description: "Overview: PALKA is an internal corporate Learning & Development platform for PT PAL Indonesia's Human Capital division, supporting workforce training and competency tracking.\nProblem: Training needs analysis (LDNA), competency matrices, learning hours tracking, and internal certifications were previously managed across disconnected documents and spreadsheets.\nMy Contribution: Worked as part of the engineering team to implement LDNA workflows, competency matrix mapping, training management modules, and executive telemetry views.\nImplementation: Built with Laravel, PHP 8.3, PostgreSQL, Blade, Tailwind CSS, Alpine.js, and Vite.\nOutcome: Centralized training programs, learning-hour records, and competency tracking into a unified portal for HR and division managers.",
      image: "/projects/learning-development-system/palka-executive-telemetry.webp",
      image_url: "/projects/learning-development-system/palka-executive-telemetry.webp",
      coverImage: "/projects/learning-development-system/palka-executive-telemetry.webp",
      gallery: [
        "/projects/learning-development-system/palka-executive-telemetry.webp",
        "/projects/learning-development-system/palka-dashboard.webp",
        "/projects/learning-development-system/palka-competency-matrix.webp",
        "/projects/learning-development-system/palka-career-ldna.webp",
        "/projects/learning-development-system/palka-training-management.webp"
      ],
      link: "https://github.com/firdausbiaf/learning-development-system",
      videoUrl: null,
      deviceType: "desktop",
      featured: true,
      stack: "Laravel · PHP 8.3 · PostgreSQL · Blade · Tailwind CSS · Alpine.js · Vite",
      outcome: "Centralized LDNA workflows, competency matrices, and learning-hour tracking across business units.",
      sort_order: 4
    },
    {
      id: "fb1405d3-7142-4fe8-e790-20ad514e3d44",
      _id: "fb1405d3-7142-4fe8-e790-20ad514e3d44",
      title: "HCA Insights & HRIS Analytics Portal",
      subtitle: "PT PAL Indonesia (Persero) — Human Capital Management",
      year: "2026",
      role: "Fullstack & Analytics Engineer",
      category: "HRIS & Enterprise Analytics",
      categoryTab: "web",
      displayCategory: "HRIS & Enterprise Analytics",
      slug: "hca-pal",
      tags: ["Laravel 13", "PHP 8.3", "PostgreSQL", "Tailwind CSS", "Chart.js", "Three.js"],
      description: "Overview: HCA Insights is an internal Human Capital Analytics portal for PT PAL Indonesia that brings recruitment, innovation programs, competency assessments, and operational metrics into one dashboard.\nProblem: HR leadership needed consolidated visibility across multiple internal programs—such as Career recruitment funnels, CII innovation submissions, PACES assessments, and MBPAL operations—without pulling separate reports.\nMy Contribution: Contributed to dashboard development, data aggregation queries, interactive chart views, and front-end UI implementation.\nImplementation: Built with Laravel 13, PHP 8.3, PostgreSQL, Blade, Tailwind CSS, Chart.js, Three.js, and Vite.\nOutcome: Provided HR stakeholders with unified, filterable dashboards across core Human Capital modules in a single portal.",
      image: "/projects/hca-pal/insights-dashboard.webp",
      image_url: "/projects/hca-pal/insights-dashboard.webp",
      coverImage: "/projects/hca-pal/insights-dashboard.webp",
      gallery: [
        "/projects/hca-pal/insights-dashboard.webp",
        "/projects/hca-pal/cii-innovation.webp",
        "/projects/hca-pal/paces-assessment.webp",
        "/projects/hca-pal/career-dashboard.webp",
        "/projects/hca-pal/mbpal-operations.webp",
        "/projects/hca-pal/shipyard-overview.webp"
      ],
      link: "https://github.com/hakan009/HCA-PAL",
      videoUrl: null,
      deviceType: "desktop",
      featured: true,
      stack: "Laravel 13 · PHP 8.3 · PostgreSQL · Blade · Tailwind CSS · Chart.js · Three.js · Vite",
      outcome: "Consolidated core Human Capital modules into interactive, filterable executive dashboards.",
      sort_order: 5
    },
    {
      id: "ac2516e4-8253-40f9-f801-31be625f4e55",
      _id: "ac2516e4-8253-40f9-f801-31be625f4e55",
      title: "Internship PAL — End-to-End Enterprise Internship Management",
      subtitle: "PT PAL Indonesia (Persero) — Human Capital Administration",
      year: "2026",
      role: "Fullstack Developer & System Engineer",
      category: "EdTech & Management Portal",
      categoryTab: "web",
      displayCategory: "EdTech & Management Portal",
      slug: "internship-pal",
      tags: ["Laravel", "Livewire", "Tailwind CSS", "Alpine.js", "SQLite/MySQL", "Canvas Studio"],
      description: "Overview: Internship PAL is an end-to-end internship management and applicant tracking platform for PT PAL Indonesia, covering quota requests, vacancy publishing, candidate screening, attendance, and document issuance.\nProblem: Coordinating internship quotas across multiple work units, screening applicants, tracking attendance, and issuing ID cards and certificates required heavy manual administration.\nMy Contribution: Contributed to full-stack feature development, including quota approval workflows, applicant screening tables, attendance tracking, and the interactive ID card and certificate template studios.\nImplementation: Built with Laravel 13, Livewire, Tailwind CSS, Alpine.js, HTML5 Canvas, SQLite/MySQL, and browser Geolocation.\nOutcome: Unified the internship lifecycle into one platform and automated digital ID card and graduation certificate generation.",
      image: "/projects/intern-pal/portal-hero.webp",
      image_url: "/projects/intern-pal/portal-hero.webp",
      coverImage: "/projects/intern-pal/portal-hero.webp",
      gallery: [
        "/projects/intern-pal/portal-hero.webp",
        "/projects/intern-pal/quota-approval.webp",
        "/projects/intern-pal/applicant-screening.webp",
        "/projects/intern-pal/intern-attendance.webp",
        "/projects/intern-pal/unit-kerja-quota.webp",
        "/projects/intern-pal/id-card-studio.webp",
        "/projects/intern-pal/certificate-studio.webp",
        "/projects/intern-pal/internship-dashboard.webp"
      ],
      link: "https://github.com/agustylabdanayoga25/internship-pal",
      videoUrl: null,
      deviceType: "desktop",
      featured: true,
      stack: "Laravel 13 · Livewire · Tailwind CSS · Alpine.js · Canvas Studio · SQLite/MySQL · Geolocation API",
      outcome: "Digitized quota approvals, applicant screening, attendance tracking, and automated ID card and certificate generation.",
      sort_order: 6
    },
    {
      id: "bd3627f5-9364-410a-0912-42cf73605f66",
      _id: "bd3627f5-9364-410a-0912-42cf73605f66",
      title: "Dua Sisi Laundry — Cloud POS & Production Pipeline System",
      subtitle: "Dua Sisi Express & Coin Laundry",
      year: "2026",
      role: "Fullstack Developer & System Architect",
      category: "Cloud POS & Retail SaaS",
      categoryTab: "web",
      displayCategory: "Cloud POS & Retail SaaS",
      slug: "duasisi-pos",
      tags: ["Next.js", "React 19", "TypeScript", "Tailwind CSS", "Google Apps Script", "Web Bluetooth", "PWA"],
      description: "Overview: A cloud/PWA Point of Sale (POS) and operations management system built for Express and Self-Service Coin Laundry outlets.\nProblem: Managing walk-in orders, multi-stage laundry production, shift cash reconciliation, thermal receipts, and customer order updates manually led to tracking gaps between shifts.\nMy Contribution: Designed and developed the full-stack POS interface, Kanban production board, shift handover workflow, Bluetooth thermal printing, and customer order-tracking portal.\nImplementation: Built with Next.js 16, React 19, TypeScript, Tailwind CSS, Web Bluetooth ESC/POS printing, and Google Apps Script as a low-cost serverless backend.\nOutcome: Replaced manual paper tickets with a digital POS, shift cash tracking, automated WhatsApp e-receipts, and self-service order status lookup.",
      image: "/projects/duasisi-pos/pos-terminal.webp",
      image_url: "/projects/duasisi-pos/pos-terminal.webp",
      coverImage: "/projects/duasisi-pos/pos-terminal.webp",
      gallery: [
        "/projects/duasisi-pos/pos-terminal.webp",
        "/projects/duasisi-pos/customer-portal.webp",
        "/projects/duasisi-pos/enota.webp",
        "/projects/duasisi-pos/pos-internal.webp"
      ],
      link: "https://github.com/roqueforti/duasisi-pos",
      videoUrl: null,
      deviceType: "desktop",
      featured: true,
      stack: "Next.js 16 (Turbopack) · React 19 · TypeScript · Tailwind CSS · Google Apps Script · Web Bluetooth ESC/POS · OpenStreetMap Photon API",
      outcome: "Digitized cashier transactions, shift reconciliation, Kanban laundry tracking, and Bluetooth thermal receipt printing.",
      sort_order: 7
    },
    {
      id: "ce473806-0475-421b-1a23-53d084716077",
      _id: "ce473806-0475-421b-1a23-53d084716077",
      title: "Hay Day Daku Cello — Interactive Catalog & WhatsApp Store",
      subtitle: "Daku Cello Gaming Store",
      year: "2025",
      role: "Frontend Developer",
      category: "E-Commerce & Interactive Web",
      categoryTab: "web",
      displayCategory: "E-Commerce & Interactive Web",
      slug: "hayday-daku-cello",
      tags: ["Next.js", "React", "Tailwind CSS", "Firebase", "SheetJS"],
      description: "Overview: An interactive product catalog and order calculator web application built for a gaming commodity store.\nProblem: Buyers previously had to ask for prices manually across dozens of item tiers, creating slow back-and-forth chats and calculation mistakes.\nMy Contribution: Built the responsive frontend catalog, tiered discount calculator, admin inventory management view, and formatted WhatsApp checkout generator.\nImplementation: Built with Next.js 14, React, Tailwind CSS, Firebase, and SheetJS for spreadsheet import/export.\nOutcome: Enabled buyers to browse items, calculate totals automatically, and send structured order summaries directly to WhatsApp.",
      image: "/projects/hayday/catalog.webp",
      image_url: "/projects/hayday/catalog.webp",
      coverImage: "/projects/hayday/catalog.webp",
      gallery: [
        "/projects/hayday/catalog.webp",
        "/projects/hayday/admin.webp",
        "/projects/hayday/mobile.webp"
      ],
      link: "https://github.com/roqueforti/hayday-daku-cello",
      videoUrl: null,
      deviceType: "desktop",
      featured: false,
      stack: "Next.js 14 · React · Tailwind CSS · Firebase · SheetJS · WhatsApp API Integration",
      outcome: "Replaced manual price quoting with an instant cart calculator and structured WhatsApp order checkout.",
      sort_order: 8
    },
    {
      id: "23497c03-2630-4f1e-9308-6783922e2c43",
      _id: "23497c03-2630-4f1e-9308-6783922e2c43",
      title: "Brewtech: SaaS Platform Connecting Schools and Cafés for Inclusive Barista Training and Sociopreneurship",
      subtitle: "Mandala Pure Love - Innovillage",
      year: "2026",
      role: "Fullstack Developer",
      category: "SaaS & LMS",
      categoryTab: "web",
      displayCategory: "SaaS & LMS",
      slug: "brewtech",
      tags: ["Fullstack"],
      description: "Overview: BrewTech is a SaaS web platform created under the Innovillage program to connect vocational schools—particularly those serving students with disabilities—with partner cafés for barista training and placement.\nProblem: Schools and café partners lacked a shared platform to deliver accessible barista training modules, track student assessments, and coordinate internship placements.\nMy Contribution: Contributed to requirements analysis, system architecture, frontend and backend feature implementation, database schema design, and deployment.\nImplementation: Built with Next.js, TypeScript, Supabase, and Tailwind CSS with accessibility-focused interface design.\nOutcome: Delivered a working training and placement platform selected in the Innovillage Top 180 social projects.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/d75bf594d37430dc296b5ed08c38dca3e5fb212b-1920x9728.png",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/d75bf594d37430dc296b5ed08c38dca3e5fb212b-1920x9728.png",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/d75bf594d37430dc296b5ed08c38dca3e5fb212b-1920x9728.png",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/d75bf594d37430dc296b5ed08c38dca3e5fb212b-1920x9728.png","https://cdn.sanity.io/images/1plh3iom/production/2dead6fb99635c45f7a7034516ad87c07a3cdbf6-1920x1301.png","https://cdn.sanity.io/images/1plh3iom/production/fc98f7659b37833984becc05133a60087d044fc7-1920x11214.png","https://cdn.sanity.io/images/1plh3iom/production/ea73752cfd3090298724759b9143d7c22a548c72-1920x2560.png","https://cdn.sanity.io/images/1plh3iom/production/f4fe4c87ccb57d47018f62d25a2419cbc0d60014-1920x1020.png","https://cdn.sanity.io/images/1plh3iom/production/92c37159b8c85933234f6fbc8a4d4457f8c15e74-1920x912.png","https://cdn.sanity.io/images/1plh3iom/production/2456e178d607537033eb34be1308df653ff96a3e-1920x1165.png","https://cdn.sanity.io/images/1plh3iom/production/1a5ffd10e471c564e6f857634b580de004e98b26-1920x3966.png","https://cdn.sanity.io/images/1plh3iom/production/13a05208e87bad7579b482682cf27fdccbb02454-1920x1601.png","https://cdn.sanity.io/images/1plh3iom/production/9899a4263e2c0b65bca3cc5f9661dff1abcc3e43-1920x1060.png","https://cdn.sanity.io/images/1plh3iom/production/f46a7c443e64a89d17019fd92bf9892e80747177-1920x3922.png","https://cdn.sanity.io/images/1plh3iom/production/718f78109a9ce46cafc310a634a6e31ea0fccd42-1920x2447.png","https://cdn.sanity.io/images/1plh3iom/production/f71ce8b886cc783ab5f042ea7581560628b46c41-1920x1934.png","https://cdn.sanity.io/images/1plh3iom/production/a7460864890e1454c1594709fb404a95f6ce2679-1920x2120.png","https://cdn.sanity.io/images/1plh3iom/production/65be43d0a5a221b8e3eeff90227486525764d103-1920x1187.png"],
      link: "https://brewtech.site",
      videoUrl: null,
      deviceType: "desktop",
      featured: true,
      stack: "Next.js · TypeScript · Supabase · Tailwind CSS · Accessibility",
      outcome: "Connected vocational schools and partner cafés with accessible barista training and placement workflows (Innovillage Top 180).",
      sort_order: 9
    },
    {
      id: "e2117049-335d-420e-9797-20a35943bd7d",
      _id: "e2117049-335d-420e-9797-20a35943bd7d",
      title: "Profile+ HR Management System",
      subtitle: "Profile Image Studio",
      year: "2025",
      role: "UI/UX Designer",
      category: "HRIS Suite",
      categoryTab: "ui",
      displayCategory: "HRIS Suite",
      slug: "profile-plus",
      tags: ["UI/UX Design"],
      description: "Overview: ProFile+ is an HR Management System interface designed to centralize employee records, attendance tracking, and performance evaluations.\nProblem: HR teams needed a clearer, unified dashboard layout to handle day-to-day personnel records and review workflows without cluttered spreadsheets.\nMy Contribution: Designed the UI/UX architecture, dashboard views, and interactive Figma components for employee management and evaluation screens.\nImplementation: Designed in Figma with component-based layouts ready for React, Tailwind CSS, and REST API integration.\nOutcome: Delivered a cohesive HRIS design system covering employee profiles, attendance, and performance review workflows.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/ff6aebe776f7332fce8dcbd0b018bc15103ec8ba-1920x2370.png",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/ff6aebe776f7332fce8dcbd0b018bc15103ec8ba-1920x2370.png",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/ff6aebe776f7332fce8dcbd0b018bc15103ec8ba-1920x2370.png",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/ff6aebe776f7332fce8dcbd0b018bc15103ec8ba-1920x2370.png","https://cdn.sanity.io/images/1plh3iom/production/31afe7aaca045d15d9d1eb31cf695afe9bd5a906-1920x1528.png","https://cdn.sanity.io/images/1plh3iom/production/2116933691bce4a02d323ee3dc769fb2e2f85142-1920x2557.png","https://cdn.sanity.io/images/1plh3iom/production/5003b8bdb82c6cd7f18848096fd7d1c9b80af514-1920x1258.png","https://cdn.sanity.io/images/1plh3iom/production/c6c63e9bf7253f642f901e13278626ddfc636963-1920x912.png","https://cdn.sanity.io/images/1plh3iom/production/e134a192f2856ebb16872479a69b128a4e87025a-1920x917.png","https://cdn.sanity.io/images/1plh3iom/production/2a8a6f23bf90f1aef09697e83ff43d7521a283ae-1920x1347.png","https://cdn.sanity.io/images/1plh3iom/production/31ecc6af2705b86edd75fd08ac63305c08558cf0-1920x1336.png","https://cdn.sanity.io/images/1plh3iom/production/0f69d90ac9ac5eb4cd3dd31e4ca3db9690508564-1920x1873.png","https://cdn.sanity.io/images/1plh3iom/production/f7f03a3025665be28eee1504e9ffc81fe4794807-1920x912.png","https://cdn.sanity.io/images/1plh3iom/production/07f494dc35ff11dd96ed047f9b55415164890992-1920x1258.png","https://cdn.sanity.io/images/1plh3iom/production/774c1b3de29cdfb5aed57ff8e83af1c8167068c0-1920x1546.png","https://cdn.sanity.io/images/1plh3iom/production/da83aac4f96dcba972fc3b1709cb64734e1a7b62-1920x912.png","https://cdn.sanity.io/images/1plh3iom/production/95ac2da3f5286ce3d3f94be8f64f3c7569862bba-1920x1092.png","https://cdn.sanity.io/images/1plh3iom/production/08d2c704cd88447c616bf99a3bbc8465f339d5d7-1920x1755.png","https://cdn.sanity.io/images/1plh3iom/production/48f66e55155e7f07ad9bb36120760a5cbd59aa72-1920x1152.png"],
      link: null,
      videoUrl: null,
      deviceType: "desktop",
      featured: true,
      stack: "Figma · React · Tailwind CSS · REST APIs · Dashboard",
      outcome: "Delivered a structured HRIS UI/UX system for employee data, attendance, and performance workflows.",
      sort_order: 9
    },
    {
      id: "854c49d0-f6ee-4740-93da-3ed8b9d4f13a",
      _id: "854c49d0-f6ee-4740-93da-3ed8b9d4f13a",
      title: "Disnakertrans Jatim",
      subtitle: "Disnakertrans Jatim",
      year: "2025",
      role: "UI/UX Designer",
      category: "GovTech Portal",
      categoryTab: "ui",
      displayCategory: "GovTech Portal",
      slug: "disnakertrans-jatim",
      tags: ["UI/UX Design"],
      description: "Overview: Public web portal interface redesign for the East Java Manpower and Transmigration Office (Disnakertrans Jatim).\nProblem: Citizens and employers needed clearer navigation and mobile-friendly access to public labor services, regulations, and grievance information.\nMy Contribution: Designed responsive web and mobile UI/UX layouts and CMS dashboard views during my role at SEAL.\nImplementation: Built around WCAG accessibility principles and structured for Laravel, Livewire, MySQL, and Bootstrap.\nOutcome: Improved information hierarchy and mobile usability for public manpower service portals.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/a4dac36d02b97aabf019333450c398342b02fa29-360x5140.png",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/a4dac36d02b97aabf019333450c398342b02fa29-360x5140.png",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/a4dac36d02b97aabf019333450c398342b02fa29-360x5140.png",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/a4dac36d02b97aabf019333450c398342b02fa29-360x5140.png","https://cdn.sanity.io/images/1plh3iom/production/c84bb2911765239c661872903587287738e92e28-360x3119.png","https://cdn.sanity.io/images/1plh3iom/production/702a7d332dd16d86e46d1b5fe0696be220bbbc68-360x2540.png"],
      link: "https://disnakertrans.jatimprov.go.id/",
      videoUrl: null,
      deviceType: "mobile",
      featured: false,
      stack: "Laravel · MySQL · Bootstrap · Livewire · WCAG",
      outcome: "Delivered an accessible, mobile-first public service interface and CMS layout.",
      sort_order: 10
    },
    {
      id: "701a0e4b-4d6c-4404-a723-70e13b4aecb6",
      _id: "701a0e4b-4d6c-4404-a723-70e13b4aecb6",
      title: "Among Rasa - Landing Page",
      subtitle: "Kafe Among Rasa",
      year: "2025",
      role: "Web Developer",
      category: "Landing Page",
      categoryTab: "landing",
      displayCategory: "Landing Page",
      slug: "among-rasa",
      tags: [],
      description: "Overview: A web showcase built for Kafe Among Rasa, a sociopreneurship café initiative supporting graduates of SLB YPAC Malang.\nProblem: The community initiative needed an online presence to communicate its mission, story, and inclusive barista training collaboration.\nMy Contribution: Designed and developed the responsive landing page and content presentation.\nImplementation: Built with Next.js and Tailwind CSS.\nOutcome: Established a clear web presence for Kafe Among Rasa and its community partnership program.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/c401442607a60e14c6db577a2975c03702065f52-1920x17643.png",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/c401442607a60e14c6db577a2975c03702065f52-1920x17643.png",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/c401442607a60e14c6db577a2975c03702065f52-1920x17643.png",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/c401442607a60e14c6db577a2975c03702065f52-1920x17643.png"],
      link: "https://roqueforti.github.io/AmongRasa/",
      videoUrl: null,
      deviceType: "desktop",
      featured: false,
      stack: "Next.js · Tailwind CSS · Responsive Web",
      outcome: "Launched an accessible web showcase for Kafe Among Rasa's inclusive barista initiative.",
      sort_order: 11
    },
    {
      id: "db826ed7-478f-4d6d-bf6f-65c97ee66c70",
      _id: "db826ed7-478f-4d6d-bf6f-65c97ee66c70",
      title: "JayaTrans - Landing Page",
      subtitle: "Internship Technical Test",
      year: "2025",
      role: "UI/UX Designer",
      category: "UI/UX & Travel",
      categoryTab: "landing",
      displayCategory: "UI/UX & Travel",
      slug: "jayatrans",
      tags: [],
      description: "Overview: A responsive landing page concept for JayaTrans, an intercity and interprovincial bus operator.\nProblem: Prospective passengers needed a clearer booking entry point, route overview, and fleet presentation.\nMy Contribution: Created the UI/UX design and responsive landing page layout.\nImplementation: Designed in Figma with a structured component system.\nOutcome: Delivered a clean booking-focused landing page prototype.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/b83e52dfa349eb8267e7a3bf878d44bc338d348e-1440x5702.png",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/b83e52dfa349eb8267e7a3bf878d44bc338d348e-1440x5702.png",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/b83e52dfa349eb8267e7a3bf878d44bc338d348e-1440x5702.png",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/b83e52dfa349eb8267e7a3bf878d44bc338d348e-1440x5702.png"],
      link: null,
      videoUrl: null,
      deviceType: "desktop",
      featured: false,
      stack: "Figma · Responsive Web Design · Design System",
      outcome: "Designed a structured shuttle booking and route exploration interface.",
      sort_order: 12
    },
    {
      id: "30c330b6-88e0-4486-a29a-e1b4b75d2f25",
      _id: "30c330b6-88e0-4486-a29a-e1b4b75d2f25",
      title: "Pos Paud Teratai - Landing Page",
      subtitle: "Pos Paud Teratai Malang",
      year: "2025",
      role: "Web Developer",
      category: "Education Portal",
      categoryTab: "landing",
      displayCategory: "Education Portal",
      slug: "pos-paud-teratai",
      tags: [],
      description: "Overview: Informational web portal for Pos Paud Teratai, an early childhood education center in Malang.\nProblem: Parents lacked an accessible online page to view program details, schedules, and enrollment contact information.\nMy Contribution: Built and deployed the responsive landing page.\nImplementation: Built with Next.js and Tailwind CSS.\nOutcome: Provided parents with a clear informational portal for early childhood programs.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/403983ef18bd5a49ade223f973fa199270bc0211-1920x3835.png",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/403983ef18bd5a49ade223f973fa199270bc0211-1920x3835.png",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/403983ef18bd5a49ade223f973fa199270bc0211-1920x3835.png",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/403983ef18bd5a49ade223f973fa199270bc0211-1920x3835.png"],
      link: "https://roqueforti.github.io/Pos-Paud-Teratai/",
      videoUrl: null,
      deviceType: "desktop",
      featured: false,
      stack: "Next.js · Tailwind CSS · Mobile-First UI",
      outcome: "Created an accessible informational hub for parents and educators.",
      sort_order: 13
    },
    {
      id: "8148ca78-c69e-4925-8134-5e0544cd66f9",
      _id: "8148ca78-c69e-4925-8134-5e0544cd66f9",
      title: "Polinema Creative Center - College Project",
      subtitle: "College Project",
      year: "2023",
      role: "Web Developer",
      category: "Creative Hub",
      categoryTab: "web",
      displayCategory: "Creative Hub",
      slug: "polinema-creative-center",
      tags: [],
      description: "Overview: A web-based reservation system for campus public spaces and creative facilities at Politeknik Negeri Malang.\nProblem: Student organizations and departments previously relied on manual booking forms to check room availability and reserve facilities.\nMy Contribution: Developed reservation workflows, database tables, and front-end pages as part of a college engineering project.\nImplementation: Built with PHP, Laravel, MySQL, and Bootstrap.\nOutcome: Structured facility availability viewing and booking requests into a centralized web application.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/21d72650259fbff73393b508a78b51ae681efb76-1920x2602.png",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/21d72650259fbff73393b508a78b51ae681efb76-1920x2602.png",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/21d72650259fbff73393b508a78b51ae681efb76-1920x2602.png",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/21d72650259fbff73393b508a78b51ae681efb76-1920x2602.png","https://cdn.sanity.io/images/1plh3iom/production/d5e3391be42c36c8a90f782e0add88a6b9a2a821-1920x912.png"],
      link: "https://roqueforti.github.io/Polinema-Creative-Center/",
      videoUrl: null,
      deviceType: "desktop",
      featured: false,
      stack: "PHP · Laravel · MySQL · Bootstrap",
      outcome: "Digitized campus facility availability checks and booking requests.",
      sort_order: 14
    },
    {
      id: "7cc8d06e-a901-4df8-ad46-9fb41913a917",
      _id: "7cc8d06e-a901-4df8-ad46-9fb41913a917",
      title: "[Episode 1] Intention | Web Series The Nevasca 2021",
      subtitle: "The Nevasca - SMAN 1 Malang",
      year: "2021",
      role: "Director",
      category: "Web Series",
      categoryTab: "creative",
      displayCategory: "Web Series",
      slug: "the-nevasca-ep-1",
      tags: [],
      description: "Episode 1 (Intention) of The Nevasca 2021 web series produced for SMAN 1 Malang, introducing Nevara's creative journey and determination.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/2d9eb0f76d140258299449a4c1f5c118ddf30d8d-1513x851.png",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/2d9eb0f76d140258299449a4c1f5c118ddf30d8d-1513x851.png",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/2d9eb0f76d140258299449a4c1f5c118ddf30d8d-1513x851.png",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/2d9eb0f76d140258299449a4c1f5c118ddf30d8d-1513x851.png"],
      link: null,
      videoUrl: "https://youtu.be/gkrWOBLSqd0?si=sY6A81i-2sLXm8ls",
      deviceType: "desktop",
      featured: false,
      stack: "Film Direction · Screenplay · Production",
      outcome: "SMAN 1 Malang Web Series - Episode 1 (Intention) highlighting student creative aspirations.",
      sort_order: 15
    },
    {
      id: "27dbca6a-c675-4981-8e69-3dccb43d2782",
      _id: "27dbca6a-c675-4981-8e69-3dccb43d2782",
      title: "[Episode 2] Decision | Web Series The Nevasca 2021",
      subtitle: "The Nevasca - SMAN 1 Malang",
      year: "2021",
      role: "Director",
      category: "Web Series",
      categoryTab: "creative",
      displayCategory: "Web Series",
      slug: "the-nevasca-ep-2",
      tags: [],
      description: "Episode 2 (Decision) of The Nevasca 2021 web series, following Nevara as she faces family pushback while pursuing open recruitment.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/8b65b746a0e05321f214a45e03d08d7d3812093a-1920x1080.png",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/8b65b746a0e05321f214a45e03d08d7d3812093a-1920x1080.png",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/8b65b746a0e05321f214a45e03d08d7d3812093a-1920x1080.png",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/8b65b746a0e05321f214a45e03d08d7d3812093a-1920x1080.png"],
      link: null,
      videoUrl: "https://youtu.be/sKo4TljNbBw?si=jvfiyW9B2DBlRx1P",
      deviceType: "desktop",
      featured: false,
      stack: "Film Direction · Cinematography · Post-Production",
      outcome: "SMAN 1 Malang Web Series - Episode 2 (Decision).",
      sort_order: 16
    },
    {
      id: "d0b450a0-ecf8-40bb-8ca0-4bfec5f57350",
      _id: "d0b450a0-ecf8-40bb-8ca0-4bfec5f57350",
      title: "[Episode 3] Reality | Web Series The Nevasca 2021",
      subtitle: "The Nevasca - SMAN 1 Malang",
      year: "2021",
      role: "Director",
      category: "Web Series",
      categoryTab: "creative",
      displayCategory: "Web Series",
      slug: "the-nevasca-ep-3",
      tags: [],
      description: "Episode 3 (Reality) of The Nevasca 2021 web series, depicting the personal and family challenges of stepping outside one's comfort zone.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/104ec3cb88f75d4013ba69a2ce1ca45c8c90b4e5-1556x875.png",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/104ec3cb88f75d4013ba69a2ce1ca45c8c90b4e5-1556x875.png",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/104ec3cb88f75d4013ba69a2ce1ca45c8c90b4e5-1556x875.png",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/104ec3cb88f75d4013ba69a2ce1ca45c8c90b4e5-1556x875.png"],
      link: null,
      videoUrl: "https://youtu.be/d5OV0MaayvQ?si=fUbRTszLpdRdaghE",
      deviceType: "desktop",
      featured: false,
      stack: "Film Direction · Color Grading · Audio Post",
      outcome: "SMAN 1 Malang Web Series - Episode 3 (Reality).",
      sort_order: 17
    },
    {
      id: "0e8bcc54-eaff-444f-84f3-5f7bb200fdab",
      _id: "0e8bcc54-eaff-444f-84f3-5f7bb200fdab",
      title: "[Episode 4] Final | Web Series The Nevasca 2021",
      subtitle: "The Nevasca - SMAN 1 Malang",
      year: "2021",
      role: "Director",
      category: "Web Series",
      categoryTab: "creative",
      displayCategory: "Web Series",
      slug: "the-nevasca-ep-4",
      tags: [],
      description: "Final episode (Episode 4) of The Nevasca 2021 web series, concluding the story amidst the disruptions of the pandemic.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/b885e34db220974faec1bdd670629e2eb3140f6c-1280x720.png",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/b885e34db220974faec1bdd670629e2eb3140f6c-1280x720.png",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/b885e34db220974faec1bdd670629e2eb3140f6c-1280x720.png",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/b885e34db220974faec1bdd670629e2eb3140f6c-1280x720.png"],
      link: null,
      videoUrl: "https://youtu.be/ad1VNNsuzZM?si=jqPjwWf_i8_1les4",
      deviceType: "desktop",
      featured: false,
      stack: "Film Direction · Sound Design · Final Cut",
      outcome: "SMAN 1 Malang Web Series - Finale Episode 4 (Final).",
      sort_order: 18
    },
    {
      id: "e5550c64-f4ff-4eab-a876-316b9e5ca5d3",
      _id: "e5550c64-f4ff-4eab-a876-316b9e5ca5d3",
      title: "[Official Teaser] Altruism : Miracle of the Sweetest Journey",
      subtitle: "The Nevasca - SMAN 1 Malang",
      year: "2021",
      role: "Video Editor",
      category: "Video Production",
      categoryTab: "creative",
      displayCategory: "Video Production",
      slug: "the-nevasca-teaser",
      tags: [],
      description: "Official Teaser The Nevasca 2021 is out now!\nThe Nevasca 2021 x Bantoo.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/cbd2cea156518661be33c5973a8ce956161615dc-1315x740.png",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/cbd2cea156518661be33c5973a8ce956161615dc-1315x740.png",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/cbd2cea156518661be33c5973a8ce956161615dc-1315x740.png",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/cbd2cea156518661be33c5973a8ce956161615dc-1315x740.png"],
      link: null,
      videoUrl: "https://www.youtube.com/watch?v=VCGWzbCOR4Y",
      deviceType: "desktop",
      featured: false,
      stack: "Adobe Premiere · After Effects · Sound Mixing",
      outcome: "Official teaser trailer for SMAN 1 Malang's flagship creative series.",
      sort_order: 19
    },
    {
      id: "608b9d00-a43e-4a51-8393-150694f13019",
      _id: "608b9d00-a43e-4a51-8393-150694f13019",
      title: "KOS ATOS - Kita Beda Berbahaya (OFFICIAL MUSIC VIDEO)",
      subtitle: "Kos Atos",
      year: "2018",
      role: "Video Editor",
      category: "Music Video",
      categoryTab: "creative",
      displayCategory: "Music Video",
      slug: "kos-atos-mv",
      tags: [],
      description: "Official music video editing and post-production for Indonesian indie band Kos Atos — Kita Beda Berbahaya.",
      image: "https://cdn.sanity.io/images/1plh3iom/production/e304bf388a1f2e1ac0e30d6118e9cdb9d89b86c7-519x416.jpg",
      image_url: "https://cdn.sanity.io/images/1plh3iom/production/e304bf388a1f2e1ac0e30d6118e9cdb9d89b86c7-519x416.jpg",
      coverImage: "https://cdn.sanity.io/images/1plh3iom/production/e304bf388a1f2e1ac0e30d6118e9cdb9d89b86c7-519x416.jpg",
      gallery: ["https://cdn.sanity.io/images/1plh3iom/production/e304bf388a1f2e1ac0e30d6118e9cdb9d89b86c7-519x416.jpg"],
      link: null,
      videoUrl: "https://youtu.be/sKHoqxOmrjk?si=YpmvlbK8oLNT7-eG",
      deviceType: "desktop",
      featured: false,
      stack: "Video Editing · Color Grading · VFX",
      outcome: "Official Music Video for KOS ATOS - Kita Beda Berbahaya.",
      sort_order: 20
    }
  ],
  bio: {
    name: "Hilman Zahrawa",
    headline: "Full-Stack Developer | Business-Oriented Digital Solutions | AI-Powered Applications",
    tagline: "Building Digital Products That Solve Real Business Problems.",
    about: "Full-Stack Developer experienced in building web applications, enterprise HRIS and internal business tools, data dashboards, and AI-powered systems. At PT PAL Indonesia (Persero), I work on Human Capital Management and HRIS platforms—collaborating with stakeholders to turn operational requirements into maintainable production software using Next.js, Laravel, TypeScript, SQL, and Python.",
    experience_summary: "Full-stack development across enterprise HRIS systems, internal business tools, and AI-powered web applications.",
    location: "Malang, Indonesia (Available for Remote Work Worldwide)",
    email: "budiarto3788@gmail.com",
    whatsapp: "6285806003234",
    avatar_url: "/avatar.png",
    skills: "React, Next.js, TypeScript, JavaScript, Tailwind CSS, Laravel, PHP, Node.js, REST APIs, PostgreSQL, MySQL, Python, NLP, Sentence Transformers, Power BI, Looker Studio",
    medium_username: "hilmanzahrawa",
    social_links: [
      { platform: "LinkedIn", url: "https://linkedin.com/in/hilmanzahrawa" },
      { platform: "Portfolio", url: "https://hilmanzahrawa.vercel.app" }
    ]
  },
  experiences: [
    {
      id: "exp-pal",
      company: "PT PAL Indonesia (Persero)",
      role: "HRIS Developer — Human Capital Management Division",
      slug: "pt-pal-indonesia",
      start_date: "Apr 2026",
      end_date: "Present",
      description: "Developing and maintaining internal Human Capital Management and HRIS web applications to digitize personnel workflows, correspondence approvals, competency certification, and workforce analytics.",
      details: "Collaborating with HR stakeholders and engineering teams to translate operational requirements into production Laravel and Livewire applications, relational SQL schemas, automated document generation, and analytics dashboards."
    },
    {
      id: "exp-mandala-dev",
      company: "Mandala Pure Love",
      role: "Web Developer",
      slug: "mandala-web-developer",
      start_date: "Dec 2025",
      end_date: "Apr 2026",
      description: "Contributed to the BrewTech web platform under the Innovillage program, handling requirements analysis, frontend and backend development, database structure, and deployment.",
      details: "Built with Next.js, TypeScript, Supabase, and Tailwind CSS with accessible interfaces for vocational training and placement workflows."
    },
    {
      id: "exp-seal",
      company: "Social Economic Accelerator Lab (SEAL)",
      role: "UI/UX Designer",
      slug: "seal-accelerator",
      start_date: "Aug 2025",
      end_date: "Dec 2025",
      description: "Designed responsive web interfaces and CMS dashboard layouts for the East Java Manpower and Transmigration Office (Disnakertrans Jatim) and ProFile+ HR Management System.",
      details: "Figma design systems, public-sector usability reviews, wireframing, and developer-ready interface specifications."
    },
    {
      id: "exp-mandala-strat",
      company: "Mandala Pure Love",
      role: "Creative Strategist",
      slug: "mandala-creative-strategist",
      start_date: "Sept 2025",
      end_date: "Present",
      description: "Coordinated inclusive communication campaigns and partner collaboration for disability empowerment initiatives, including 'The Cup We Share' barista training program with Kafe Among Rasa.",
      details: "Program planning, partner coordination, and community outreach."
    },
    {
      id: "exp-nzbox",
      company: "NZ Box Smart Laundry",
      role: "Social Media Specialist",
      slug: "nz-box-smart-laundry",
      start_date: "Feb 2026",
      end_date: "Apr 2026",
      description: "Managed digital campaigns, promotional content, and ad performance tracking for a 24-hour self-service laundry brand.",
      details: "Content production, campaign analytics, and customer acquisition support."
    },
    {
      id: "exp-hmti-chair",
      company: "HMTI Polinema",
      role: "Chairman",
      slug: "hmti-polinema-chairman",
      start_date: "Feb 2024",
      end_date: "Feb 2025",
      description: "Led the Information Technology student association, overseeing 11 programs across 5 departments and coordinating cross-campus initiatives.",
      details: "Organizational leadership, program planning, and stakeholder coordination."
    },
    {
      id: "exp-hmti-comm",
      company: "HMTI Polinema",
      role: "Organizing Committee",
      slug: "hmti-polinema-committee",
      start_date: "Feb 2023",
      end_date: "Feb 2024",
      description: "Coordinated logistics, technical readiness, and schedules for departmental events and student-faculty programs.",
      details: "Event operations, scheduling, and technical coordination."
    },
    {
      id: "exp-debate",
      company: "IT Dept English Community",
      role: "Debate Mentor",
      slug: "it-debate-mentor",
      start_date: "Dec 2023",
      end_date: "Feb 2025",
      description: "Coached student debaters in structured argumentation, policy analysis, and British Parliamentary debate.",
      details: "English communication coaching, argument structuring, and competition adjudication."
    }
  ],
  education: [
    {
      id: "edu-polinema",
      school: "Politeknik Negeri Malang (Polinema)",
      degree: "D4 Sistem Informasi Bisnis (Business Information Systems)",
      start_date: "Aug 2022",
      end_date: "2026",
      description: "Specialized in Software Engineering, Enterprise Database Systems, Business Process Modeling, and Web Application Architecture."
    },
    {
      id: "edu-sman1",
      school: "SMA Negeri 1 Malang",
      degree: "Mathematics & Natural Science (MIPA)",
      start_date: "Jul 2019",
      end_date: "May 2022",
      description: "Strong foundation in mathematics, analytical problem solving, and science curriculum."
    }
  ],
  honors: [
    {
      id: "aw-djarum",
      title: "\"Mandala Pure Love\" Most Inspiring Community Empowerment",
      issuer: "Djarum Beasiswa Plus",
      date: "2026",
      associated_with: "Mandala Pure Love",
      description: "Awarded as the most inspiring community empowerment initiative for 2024/2025."
    },
    {
      id: "aw-innovillage",
      title: "Innovillage Top 180 for Brewtech",
      issuer: "Innovillage",
      date: "2026",
      associated_with: "BrewTech",
      description: "Selected as one of the top 180 social projects in Indonesia for the BrewTech platform under the Innovillage program."
    },
    {
      id: "aw-debate",
      title: "2nd Runner Up - IT Poly Debate Cup",
      issuer: "IT Debate Society",
      date: "2024",
      associated_with: "Politeknik Negeri Malang",
      description: "National level public debating event adhering to the British Parliamentary Debate System format."
    },
    {
      id: "aw-4c-2024",
      title: "Finalis Desain Poster Infografis - 4C National Competition",
      issuer: "Universitas Brawijaya",
      date: "2024",
      associated_with: "Politeknik Negeri Malang",
      description: "National competition hosted by the Faculty of Computer Science at the University of Brawijaya."
    },
    {
      id: "aw-intl-debate",
      title: "2nd Best Novice Team - International I&T Open Debate Competition",
      issuer: "Indonesian Student Association in Taiwan",
      date: "2023",
      associated_with: "Politeknik Negeri Malang",
      description: "Cross-cultural public debating event drawing participants from diverse Asian nations including Indonesia, Taiwan, the Philippines, and China."
    },
    {
      id: "aw-4c-2023",
      title: "Finalis Desain Poster Infografis - 4C National Competition",
      issuer: "Universitas Brawijaya",
      date: "2023",
      associated_with: "Politeknik Negeri Malang",
      description: "National competition hosted by the Faculty of Computer Science at the University of Brawijaya."
    }
  ],
  certificates: [
    {
      id: "cert-1",
      title: "2nd Best Novice Team International I&T Open Debate Competition",
      issuer: "International Award",
      date: "2024"
    },
    {
      id: "cert-2",
      title: "2nd Place Video Competition Expo Kelembagaan OKI Polinema",
      issuer: "Polinema",
      date: "2023"
    },
    {
      id: "cert-3",
      title: "Finalist Poster Infographic Design 4C National Competition",
      issuer: "Universitas Brawijaya",
      date: "2023"
    },
    {
      id: "cert-4",
      title: "2nd Runner Up IT Poly Debate Cup",
      issuer: "Polinema",
      date: "2024"
    },
    {
      id: "cert-5",
      title: "How to Validate Your Social Project Leadership Program",
      issuer: "Innovillage",
      date: "2025"
    },
    {
      id: "cert-6",
      title: "Communicating for Community Engagement and Influence",
      issuer: "Innovillage",
      date: "2025"
    },
    {
      id: "cert-7",
      title: "Memulai Pemrograman dengan Python",
      issuer: "Dicoding Indonesia",
      date: "2024"
    },
    {
      id: "cert-8",
      title: "Belajar Dasar AI",
      issuer: "Dicoding Indonesia",
      date: "2024"
    }
  ],
  organizations: [
    {
      id: "org-1",
      name: "Himpunan Mahasiswa Teknologi Informasi (HMTI) Polinema",
      role: "Chairman",
      period: "2024 — 2025",
      description: "Led 5 core departments, 11 executive work programs, and 30+ regional campus agendas."
    },
    {
      id: "org-2",
      name: "IT Dept English Community",
      role: "Debate Mentor",
      period: "2023 — 2025",
      description: "Coached competitive varsity debate teams for regional and national championships."
    }
  ],
  landingPage: {
    title: "Home",
    tagline: "Building Digital Products That Solve Real Business Problems."
  }
};

/**
 * Fetch all portfolio data from Supabase, falling back gracefully if offline or empty
 */
export async function getPortfolioData() {
  if (!isSupabaseConfigured) {
    return fallbackPortfolioData;
  }

  try {
    const fetchPromise = Promise.all([
      supabase.from('projects').select('*').order('sort_order', { ascending: true }),
      supabase.from('bio').select('*').limit(1),
      supabase.from('experiences').select('*').order('sort_order', { ascending: true }),
      supabase.from('education').select('*').order('sort_order', { ascending: true }),
      supabase.from('honors').select('*').order('sort_order', { ascending: true }),
      supabase.from('certificates').select('*').order('sort_order', { ascending: true }),
      supabase.from('organizations').select('*').order('sort_order', { ascending: true }),
      supabase.from('landing_page').select('*').limit(1),
    ]);

    // Fast 1200ms timeout guard: prevents slow Supabase cold-starts or network latency from stalling TTFB
    const timeoutPromise = new Promise<null>((resolve) =>
      setTimeout(() => resolve(null), 1200)
    );

    const result = await Promise.race([fetchPromise, timeoutPromise]);
    if (!result) {
      console.warn("Supabase fetch exceeded 1.2s timeout, rendering instant fallback data for optimal TTFB.");
      return fallbackPortfolioData;
    }

    const [
      { data: projects, error: pErr },
      { data: bioList, error: bErr },
      { data: experiences, error: expErr },
      { data: education, error: eduErr },
      { data: honors, error: hErr },
      { data: certificates, error: cErr },
      { data: organizations, error: oErr },
      { data: landingPageList, error: lErr },
    ] = result;

    if (pErr || bErr) {
      console.warn("Supabase query warning, falling back to defaults:", pErr || bErr);
    }

    // Map projects to match the interface expected by frontend components
    const mappedProjects = (projects && projects.length > 0)
      ? projects.map((p) => {
          const fallback = fallbackPortfolioData.projects.find(fp => fp.slug === p.slug || fp.id === p.id);
          const rawTags = Array.isArray(p.tags) ? p.tags : (p.tags ? JSON.parse(p.tags) : (fallback?.tags || []));
          const rawGallery = Array.isArray(p.gallery) ? p.gallery : (p.gallery ? JSON.parse(p.gallery) : (fallback?.gallery || []));
          return {
            ...p,
            _id: p.id,
            image: p.image_url || fallback?.image || '',
            coverImage: p.image_url || fallback?.coverImage || '',
            tags: rawTags,
            gallery: (rawGallery && rawGallery.length > 0) ? rawGallery : (fallback?.gallery || []),
            categoryTab: p.category_tab || fallback?.categoryTab || 'web',
            displayCategory: p.display_category || fallback?.displayCategory || p.category || 'Web Platform',
            deviceType: p.device_type || fallback?.deviceType || 'desktop',
            mediaType: p.media_type || (fallback as any)?.mediaType || 'image',
            videoUrl: p.video_url || fallback?.videoUrl || null,
            layoutSize: p.layout_size || (fallback as any)?.layoutSize,
            stack: p.stack || fallback?.stack,
            outcome: p.outcome || fallback?.outcome,
            link: p.link || fallback?.link || null
          };
        })
      : fallbackPortfolioData.projects;

    const rawBio = bioList?.[0] || fallbackPortfolioData.bio;
    const mappedBio = {
      ...rawBio,
      avatarUrl: rawBio.avatar_url || "/avatar.png",
      socialLinks: Array.isArray(rawBio.social_links) ? rawBio.social_links : (rawBio.social_links ? JSON.parse(rawBio.social_links) : fallbackPortfolioData.bio.social_links),
      mediumUsername: rawBio.medium_username || rawBio.mediumUsername || "hilmanzahrawa"
    };

    const mappedCertificates = (certificates || []).map((c) => ({
      ...c,
      _id: c.id,
      imageUrl: c.image_url
    }));

    return {
      projects: mappedProjects,
      bio: mappedBio,
      experiences: (experiences && experiences.length > 0) ? experiences : fallbackPortfolioData.experiences,
      education: (education && education.length > 0) ? education : fallbackPortfolioData.education,
      honors: (honors && honors.length > 0) ? honors : fallbackPortfolioData.honors,
      certificates: (mappedCertificates && mappedCertificates.length > 0) ? mappedCertificates : fallbackPortfolioData.certificates,
      organizations: (organizations && organizations.length > 0) ? organizations : fallbackPortfolioData.organizations,
      landingPage: landingPageList?.[0] || fallbackPortfolioData.landingPage
    };
  } catch (error) {
    console.error("Error fetching Supabase data:", error);
    return fallbackPortfolioData;
  }
}

/**
 * Fetch a single project by its slug
 */
export async function getProjectBySlug(slug: string) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('slug', slug)
        .single();

      if (!error && data) {
        return {
          ...data,
          _id: data.id,
          image: data.image_url,
          tags: Array.isArray(data.tags) ? data.tags : (data.tags ? JSON.parse(data.tags) : []),
          gallery: Array.isArray(data.gallery) ? data.gallery : (data.gallery ? JSON.parse(data.gallery) : []),
          deviceType: data.device_type,
          mediaType: data.media_type,
          videoUrl: data.video_url,
          layoutSize: data.layout_size
        };
      }
    } catch (e) {
      console.warn("Supabase project lookup error:", e);
    }
  }

  // Fallback lookup in default projects
  return fallbackPortfolioData.projects.find(p => p.slug === slug) || null;
}

/**
 * Fetch a single experience by its slug
 */
export async function getExperienceBySlug(slug: string) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('experiences')
        .select('*')
        .eq('slug', slug)
        .single();

      if (!error && data) return data;
    } catch (e) {
      console.warn("Supabase experience lookup error:", e);
    }
  }

  // Fallback lookup
  return fallbackPortfolioData.experiences.find(e => e.slug === slug) || null;
}
