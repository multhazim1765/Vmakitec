import type { WorkflowNode } from "@/components/ProjectWorkflow";

export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  startingPrice: string | null;
  features: string[];
  technologies: string[];
  exampleProjectSlug: string | null;
}

export type ProjectStatus = "published" | "in_development";
export type ProjectActionType = "live_website" | "portal" | "case_study_only";

export interface PortfolioProject {
  id: number;
  slug: string;
  title: string;
  summary: string;
  category: string;
  categories: string[];
  status: ProjectStatus;
  projectType: string;
  actionType: ProjectActionType;
  actionNote: string | null;
  clientName: string | null;
  industry: string | null;
  projectYear: string | null;
  duration: string | null;
  servicesProvided: string[];
  techStack: string[];
  overview: string;
  challenge: string | null;
  contribution: string;
  approach: string | null;
  designProcess: string | null;
  developmentProcess: string | null;
  features: string[];
  architecture: { layer: string; detail: string }[];
  developmentChallenges: string[];
  implementedItems: string[];
  plannedItems: string[];
  outcome: string | null;
  liveUrl: string | null;
  coverImage: string | null;
  visualType: "actual" | "conceptual";
  visualCaption: string | null;
  galleryImages: string[];
  mobileImages: string[];
  isFeatured: boolean;
  workflowTitle: string;
  workflowSubtitle: string;
  workflow: WorkflowNode[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  title: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  photo: string;
  summary: string;
  skills: Record<string, string[]>;
  experience: {
    role: string;
    company: string;
    duration: string;
    points: string[];
  }[];
}

export interface TestimonialItem {
  id: number;
  clientName: string;
  role: string | null;
  companyName: string | null;
  projectName: string | null;
  feedback: string;
}

export const SITE_CONTACT = {
  brand: "VMAKITEC",
  fullName: "VMAKITEC Services and Tech Solutions",
  tagline: "We Make IT Easy",
  location: "Chennai, Tamil Nadu, India",
  email: "vmakitec@gmail.com",
  phones: ["+91 9600244885", "+91 7092768612"],
  whatsappUrl: "https://wa.me/919600244885",
  instagramUrl: "https://www.instagram.com/vmakitec?igsh=cDg3c2hqZGFnZXp5",
  linkedinUrl: "https://www.linkedin.com/in/vmakitec-services-and-tech-solutions-1b0309419/",
  githubUrl: "https://github.com/vmakitec",
  websiteUrl: "https://vmakitec.tech",
};

export const PORTFOLIO_FILTERS = [
  "All Work",
  "Websites",
  "Applications",
  "AI Solutions",
  "3D Visualization",
  "Branding",
  "Ongoing",
] as const;

export const VERIFIED_SERVICES: ServiceItem[] = [
  {
    id: 1,
    slug: "web-development",
    title: "Website Development",
    shortDescription:
      "Fast, responsive business websites, full-stack web applications, and custom admin platforms engineered for long-term maintainability.",
    startingPrice: "₹13,999",
    features: [
      "Responsive & Modern UI/UX",
      "Full-Stack Web Applications (React, Next.js, Laravel)",
      "SEO & Speed Optimization",
      "Custom CMS & API Integration",
    ],
    technologies: ["Next.js", "React", "TypeScript", "Laravel", "MySQL", "PostgreSQL"],
    exampleProjectSlug: "yas-kitchen",
  },
  {
    id: 2,
    slug: "mobile-app-development",
    title: "Mobile Application Development",
    shortDescription:
      "Cross-platform Android and iOS applications, offline-first business tools, and booking or inventory workflows.",
    startingPrice: "₹14,999",
    features: [
      "Cross-Platform iOS & Android Apps",
      "Custom Native Mobile Features & APIs",
      "Smooth & High-Performance UI",
      "App Store & Google Play Store Deployment",
    ],
    technologies: ["Flutter", "Dart", "Capacitor", "Android", "SQLite"],
    exampleProjectSlug: "water-management",
  },
  {
    id: 3,
    slug: "ai-solutions",
    title: "Artificial Intelligence",
    shortDescription:
      "Practical AI chatbots, intelligent assistants, computer vision pipelines, and workflow automation built around real operational bottlenecks.",
    startingPrice: "₹14,999",
    features: [
      "Custom AI Chatbots & Intelligent Assistants",
      "Computer Vision & Video Pipelines",
      "LLM & API Integration",
      "Workflow & Business Automation",
    ],
    technologies: ["Python", "OpenCV", "FastAPI", "TensorFlow", "Gemini AI"],
    exampleProjectSlug: "site-inspection-360",
  },
  {
    id: 4,
    slug: "data-analytics",
    title: "Data Analytics",
    shortDescription:
      "Structured ETL pipelines, executive BI dashboards, KPI tracking, and automated reporting systems that turn raw data into decisions.",
    startingPrice: "₹12,999",
    features: [
      "Interactive BI Dashboards & Visualizations",
      "Data Cleaning, ETL & Processing",
      "Automated Business Reports",
      "KPI Tracking & Reporting",
    ],
    technologies: ["Python", "SQL", "PostgreSQL", "Power BI", "Tableau", "Pandas"],
    exampleProjectSlug: null,
  },
  {
    id: 5,
    slug: "ui-ux-design",
    title: "UI/UX Design",
    shortDescription:
      "Editorial interface architecture, wireframes, high-fidelity prototypes, and reusable component systems designed for clarity.",
    startingPrice: "₹12,999",
    features: [
      "High-Fidelity Wireframes & Prototypes",
      "User Experience & Journey Optimization",
      "Mobile-First Design Systems",
      "Interactive Component Libraries",
    ],
    technologies: ["Figma", "Design Systems", "Tailwind CSS", "Responsive Grids"],
    exampleProjectSlug: "multo",
  },
  {
    id: 6,
    slug: "digital-transformation",
    title: "Digital Transformation",
    shortDescription:
      "Modernizing manual spreadsheets and legacy workflows into unified, role-based web systems and automated business operations.",
    startingPrice: "₹14,999",
    features: [
      "Business Process Automation",
      "Cloud Infrastructure & Migration Guidance",
      "Legacy System Modernization",
      "Custom Enterprise Workflow Management",
    ],
    technologies: ["Next.js", "Node.js", "Docker", "AWS", "Azure", "MySQL"],
    exampleProjectSlug: "water-management",
  },
  {
    id: 7,
    slug: "architectural-visualization",
    title: "Architectural Visualization",
    shortDescription:
      "Interactive 3D web walkthroughs and visual experiences allowing homeowners and builders to explore spaces before construction begins.",
    startingPrice: null,
    features: [
      "Interactive 3D Home Walkthroughs",
      "Browser-Based Spatial Exploration",
      "Architectural Lighting & Material Preview",
      "Client-Ready Presentation Links",
    ],
    technologies: ["WebGL", "Interactive 3D", "React", "Responsive Web"],
    exampleProjectSlug: "archviz",
  },
];

/**
 * All 7 portfolio projects — strictly truthful, zero invented revenue/stats/testimonials.
 * STRICT CONFIDENTIALITY: Zero mention of CUBE anywhere in site-inspection-360!
 */
export const VERIFIED_PROJECTS: PortfolioProject[] = [
  {
    id: 1,
    slug: "archviz",
    title: "VMAKITEC Archviz",
    summary:
      "An interactive browser-based 3D architectural walkthrough platform for exploring modern residential spaces before construction begins.",
    category: "3D Visualization",
    categories: ["3D Visualization"],
    status: "published",
    projectType: "Interactive 3D Web Platform",
    actionType: "live_website",
    actionNote: null,
    clientName: "VMAKITEC Studio",
    industry: "Architecture & Real Estate",
    projectYear: "2025",
    duration: null,
    servicesProvided: ["Architectural Visualization", "Website Development", "UI/UX Design"],
    techStack: ["WebGL", "Interactive 3D", "React", "Responsive Web"],
    overview:
      "VMAKITEC Archviz brings residential concepts such as modern villa layouts into the browser so clients, architects, and builders can inspect exterior massing, room flow, lighting, and interior proportions interactively without installing specialized CAD software.",
    challenge:
      "Static 2D floor plans and isolated renders make it hard for non-technical homeowners to understand ceiling heights, spatial transitions, and exterior-to-interior sightlines before construction starts.",
    contribution:
      "Concept, UI/UX framing, interactive web delivery, and responsive camera navigation optimized for desktop and mobile browsers.",
    approach:
      "Built a clean, low-clutter dark interface that keeps visual focus squarely on the architectural geometry, pairing smooth orbit navigation with straightforward room and property selection.",
    designProcess:
      "Framed the experience with minimal chrome, restrained contrast, and legible spatial controls so architectural materials and warm interior lighting remain the focal point.",
    developmentProcess:
      "Engineered for browser-based WebGL rendering with responsive viewport handling and shareable project links for client reviews.",
    features: [
      "Interactive browser-based 3D exterior orbit",
      "Modern residential showcase concepts",
      "Architectural lighting and material presentation",
      "Shareable client-ready web link",
      "Responsive desktop and mobile controls",
    ],
    architecture: [
      { layer: "Presentation", detail: "Responsive React interface with minimal dark framing." },
      { layer: "3D Rendering", detail: "WebGL-based interactive scene navigation directly in the browser." },
      { layer: "Delivery", detail: "Static/edge web hosting via archviz.vmakitec.tech." },
    ],
    developmentChallenges: [
      "Balancing crisp architectural lighting and glass reflections with fast browser loading.",
      "Keeping camera navigation intuitive on both mouse/trackpad and touch devices.",
    ],
    implementedItems: [
      "Public web showcase deployment at archviz.vmakitec.tech",
      "Responsive interactive scene viewing",
      "Clean architectural presentation UI",
    ],
    plannedItems: [
      "Expanded residential property catalog",
      "Additional interactive material and lighting presets",
    ],
    outcome: null,
    liveUrl: "https://archviz.vmakitec.tech",
    coverImage: "/projects/archviz/cover.jpg",
    visualType: "conceptual",
    visualCaption: "Conceptual architectural render representing modern villa walkthrough presentation. Visit live site for interactive viewing.",
    galleryImages: ["/projects/archviz/cover.jpg"],
    mobileImages: [],
    isFeatured: true,
    workflowTitle: "Visualization workflow",
    workflowSubtitle: "From architectural drawings to an interactive browser-based client review.",
    workflow: [
      { id: "plans", step: "01", title: "Architectural Plans", detail: "Floor plans, elevations, and spatial references prepared for 3D conversion.", status: "implemented" },
      { id: "prep", step: "02", title: "3D Environment Prep", detail: "Modeling structural volumes, glazing, interior rooms, and exterior site context.", status: "implemented" },
      { id: "lighting", step: "03", title: "Material & Lighting", detail: "Setting surface finishes, warm interior lighting, and exterior dusk/daylight mood.", status: "implemented" },
      { id: "webgl", step: "04", title: "WebGL Rendering", detail: "Packaging the interactive 3D scene for browser playback without plugins.", status: "implemented" },
      { id: "explore", step: "05", title: "Interactive Review", detail: "Clients orbit, inspect rooms, and review the residence via a shared link.", status: "implemented" },
    ],
  },
  {
    id: 2,
    slug: "yas-kitchen",
    title: "YAS Kitchen",
    summary:
      "A clear service showcase and WhatsApp enquiry website for chimney, gas stove, and hob cleaning, installation, and repair services.",
    category: "Websites",
    categories: ["Websites"],
    status: "published",
    projectType: "Business Service Website",
    actionType: "live_website",
    actionNote: null,
    clientName: "YAS Kitchen",
    industry: "Home & Kitchen Appliance Services",
    projectYear: "2025",
    duration: null,
    servicesProvided: ["Website Development", "UI/UX Design"],
    techStack: ["HTML5", "CSS3", "JavaScript", "Responsive Design"],
    overview:
      "YAS Kitchen provides specialized chimney normal/deep cleaning, gas stove general/deep cleaning, flame repair, and hob installation/servicing. The website turns a wide catalog of home services into a fast, mobile-first discovery and WhatsApp booking flow.",
    challenge:
      "Local homeowners browsing on phones needed to immediately identify the right cleaning or repair service, review clear options, and message the service provider without navigating complicated forms.",
    contribution:
      "End-to-end responsive website design, service presentation structure, visual asset organization, and direct WhatsApp enquiry flow.",
    approach:
      "Organized every appliance category cleanly with high-contrast typography, genuine service imagery, and prominent WhatsApp booking triggers.",
    designProcess:
      "Warm neutral visual presentation paired with clear service hierarchy so mobile visitors can scan options in seconds.",
    developmentProcess:
      "Built as a fast, lightweight responsive website requiring minimal overhead while delivering crisp imagery across phones and desktops.",
    features: [
      "Chimney normal clean, deep clean & installation showcase",
      "Gas stove general clean, deep clean & flame fix listings",
      "Hob cleaning & installation service guidance",
      "Mobile-first responsive layout",
      "Direct WhatsApp enquiry and booking flow",
    ],
    architecture: [
      { layer: "Frontend", detail: "Semantic HTML5, modular CSS3, and lightweight JavaScript." },
      { layer: "Booking Flow", detail: "Direct WhatsApp message handoff with structured service intent." },
      { layer: "Hosting", detail: "Optimized static delivery for fast local mobile loads." },
    ],
    developmentChallenges: [
      "Keeping service photography sharp while maintaining quick load times on mobile networks.",
      "Making multi-appliance booking straightforward without requiring account registration.",
    ],
    implementedItems: [
      "Complete appliance service showcase",
      "Responsive desktop and mobile layout",
      "WhatsApp booking initiation",
    ],
    plannedItems: [
      "Optional online slot scheduling if business operations expand",
    ],
    outcome: null,
    liveUrl: "https://yaskitchen.com",
    coverImage: "/projects/yas-kitchen/cover.jpg",
    visualType: "conceptual",
    visualCaption: "Conceptual desktop & mobile composition showcasing YAS Kitchen's appliance servicing experience.",
    galleryImages: ["/projects/yas-kitchen/cover.jpg"],
    mobileImages: [],
    isFeatured: true,
    workflowTitle: "Customer booking workflow",
    workflowSubtitle: "Direct discovery-to-WhatsApp enquiry flow (no automated technician dispatch claimed).",
    workflow: [
      { id: "visit", step: "01", title: "Visit Website", detail: "Customer opens the website from mobile or desktop search.", status: "implemented" },
      { id: "explore", step: "02", title: "Explore Services", detail: "Reviews chimney, gas stove, and hob cleaning or repair categories.", status: "implemented" },
      { id: "select", step: "03", title: "Select Service", detail: "Identifies the exact appliance service required.", status: "implemented" },
      { id: "details", step: "04", title: "Share Details", detail: "Provides contact, location, and preferred service timing.", status: "implemented" },
      { id: "whatsapp", step: "05", title: "WhatsApp Enquiry", detail: "Opens WhatsApp to send the booking message and coordinate directly.", status: "implemented" },
    ],
  },
  {
    id: 3,
    slug: "flying-india",
    title: "Flying India",
    summary:
      "A clean digital web platform designed for straightforward customer discovery and responsive service presentation.",
    category: "Websites",
    categories: ["Websites"],
    status: "published",
    projectType: "Responsive Web Platform",
    actionType: "case_study_only",
    actionNote: "External live URL pending verification — parked candidate domain intentionally omitted.",
    clientName: "Flying India",
    industry: "Travel & Digital Services",
    projectYear: "2025",
    duration: null,
    servicesProvided: ["Website Development", "UI/UX Design"],
    techStack: ["React", "Tailwind CSS", "Responsive Web"],
    overview:
      "Flying India is a responsive web presentation built around clear hierarchy, uncluttered page composition, and accessible service discovery across desktop and mobile viewports.",
    challenge:
      "Presenting offerings clearly without visual clutter or slow page transitions while keeping the experience consistent across screen sizes.",
    contribution:
      "Frontend interface implementation, responsive layout structure, and component styling.",
    approach:
      "Prioritized editorial spacing, crisp typography, and direct enquiry pathways so visitors can find relevant information effortlessly.",
    designProcess:
      "Balanced imagery framing with restrained colour contrast and consistent spacing tokens.",
    developmentProcess:
      "Built using reusable React components and responsive Tailwind CSS breakpoints.",
    features: [
      "Clean asymmetric editorial presentation",
      "Responsive layout verified across desktop and mobile",
      "Component-based frontend structure",
      "Clear customer discovery flow",
    ],
    architecture: [
      { layer: "Frontend", detail: "React component architecture styled with Tailwind CSS." },
      { layer: "Responsiveness", detail: "Fluid grid layouts adapting across mobile, tablet, and desktop." },
    ],
    developmentChallenges: [
      "Maintaining consistent visual balance across varying viewport widths.",
      "Live deployment URL requires confirmation before linking publicly (candidate domain currently parked).",
    ],
    implementedItems: [
      "Responsive frontend layout and components",
      "Internal case study documentation",
    ],
    plannedItems: [
      "Confirm and attach verified production deployment URL",
      "Replace conceptual preview with verified live capture once domain is active",
    ],
    outcome: null,
    liveUrl: null,
    coverImage: "/projects/flying-india/cover.jpg",
    visualType: "conceptual",
    visualCaption: "Conceptual editorial preview. Verified production URL is pending confirmation — parked domain intentionally hidden.",
    galleryImages: ["/projects/flying-india/cover.jpg"],
    mobileImages: [],
    isFeatured: true,
    workflowTitle: "Service discovery workflow",
    workflowSubtitle: "Only verified web presentation and enquiry stages are shown — no unverified booking/payment APIs assumed.",
    workflow: [
      { id: "land", step: "01", title: "Landing Experience", detail: "Visitor arrives at the responsive web presentation.", status: "implemented" },
      { id: "browse", step: "02", title: "Browse Offerings", detail: "Navigates through cleanly structured service sections.", status: "implemented" },
      { id: "review", step: "03", title: "Review Details", detail: "Reads clear summaries across mobile or desktop layouts.", status: "implemented" },
      { id: "enquiry", step: "04", title: "Initiate Enquiry", detail: "Connects via direct contact details for assistance.", status: "planned" },
    ],
  },
  {
    id: 4,
    slug: "multo",
    title: "Multo — Portfolio & Digital Services",
    summary:
      "A personal software portfolio and digital services platform combining AI & Data Science work, development offerings, and Tamil Nadu e-Sevai citizen service guidance.",
    category: "Websites",
    categories: ["Websites"],
    status: "published",
    projectType: "Personal Portfolio & Services Platform",
    actionType: "live_website",
    actionNote: null,
    clientName: "Ahamed Multhazim A",
    industry: "Software Engineering & Digital Services",
    projectYear: "2025",
    duration: null,
    servicesProvided: ["Website Development", "UI/UX Design"],
    techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    overview:
      "Multo serves as a central personal and professional hub — introducing AI & Data Science background, showcasing software projects, presenting development services, and providing structured guidance for Tamil Nadu e-Sevai citizen services.",
    challenge:
      "Unifying a technical engineering portfolio with approachable citizen-service assistance under one coherent, fast, and easy-to-navigate personal domain.",
    contribution:
      "Designed, built, and maintained the complete frontend experience, information architecture, service descriptions, and enquiry pathways.",
    approach:
      "Separated technical projects cleanly from citizen service guidance so both recruiters and everyday visitors immediately reach what they need.",
    designProcess:
      "Minimal editorial grid with clear navigation labels, monochrome hierarchy, and crisp mobile readability.",
    developmentProcess:
      "Built with modern React/Next.js practices for clean routing, fast loads, and responsive presentation.",
    features: [
      "Personal profile and AI / Data Science background",
      "Software engineering project showcase",
      "Development services overview",
      "Tamil Nadu e-Sevai citizen service guidance",
      "Direct contact and enquiry interface",
    ],
    architecture: [
      { layer: "Frontend", detail: "Next.js / React responsive portfolio application." },
      { layer: "Information Architecture", detail: "Dual-track discovery for technical and citizen services." },
      { layer: "Deployment", detail: "Live production domain at multo.dev." },
    ],
    developmentChallenges: [
      "Balancing recruiter-focused engineering depth with plain-language service guidance.",
    ],
    implementedItems: [
      "Public portfolio deployment at multo.dev",
      "Responsive layout across desktop and mobile",
      "Project and service enquiry pathways",
    ],
    plannedItems: [
      "Expanded project case study write-ups",
    ],
    outcome: null,
    liveUrl: "https://multo.dev",
    coverImage: "/projects/multo/cover.jpg",
    visualType: "conceptual",
    visualCaption: "Conceptual studio device composition representing the Multo portfolio & digital services platform.",
    galleryImages: ["/projects/multo/cover.jpg"],
    mobileImages: [],
    isFeatured: true,
    workflowTitle: "Visitor journey workflow",
    workflowSubtitle: "Dual-track navigation connecting recruiters and service enquiries.",
    workflow: [
      { id: "enter", step: "01", title: "Enter multo.dev", detail: "Visitor lands on the personal profile and overview.", status: "implemented" },
      { id: "profile", step: "02", title: "Explore Profile", detail: "Reviews AI, Data Science background, and project showcase.", status: "implemented" },
      { id: "select", step: "03", title: "Select Service Track", detail: "Chooses either software development or e-Sevai citizen guidance.", status: "implemented" },
      { id: "details", step: "04", title: "Review Details", detail: "Checks scope, required documents, or project context.", status: "implemented" },
      { id: "enquiry", step: "05", title: "Initiate Enquiry", detail: "Reaches out directly through the contact interface.", status: "implemented" },
    ],
  },
  {
    id: 5,
    slug: "water-management",
    title: "Water Management & Field Operations Platform",
    summary:
      "A centralized field operations platform connecting technicians, project managers, and authorized clients with attendance, water testing, approvals, and reporting.",
    category: "Applications",
    categories: ["Applications", "Websites"],
    status: "published",
    projectType: "Full-Stack Web & Android Operations Platform (Internship Experience)",
    actionType: "portal",
    actionNote: "Authorized access required",
    clientName: "Professional Internship Contribution",
    industry: "Water Management & Field Operations",
    projectYear: "2025",
    duration: null,
    servicesProvided: ["Full-Stack Web Development", "Mobile Application Development", "Database Design"],
    techStack: ["Next.js", "React", "TypeScript", "MySQL", "Better Auth", "Capacitor", "Android", "SMTP"],
    overview:
      "A role-based operations platform streamlining field technician attendance, daily work reporting, water testing records, manager approvals, and client monitoring. Presented accurately as internship-related professional development experience — no private records, coordinates, or institutional data are exposed.",
    challenge:
      "Coordinating distributed field technicians, verifying attendance and daily water quality submissions, and routing approvals to project managers and clients without relying on scattered chats or manual spreadsheets.",
    contribution:
      "Full-stack development contribution covering invitation-based authentication, role-based dashboards, database workflows, approval routing, and responsive web/Android packaging via Capacitor.",
    approach:
      "Structured the system around strict server-side role isolation (managers, technicians, clients), clear submission-to-approval states, and transactional MySQL persistence.",
    designProcess:
      "Calm, data-legible dashboard layouts prioritizing clarity for daily operational forms, tables, and approval queues.",
    developmentProcess:
      "Built with Next.js App Router, TypeScript, MySQL, Better Auth database sessions, Capacitor Android wrapper, and SMTP notifications.",
    features: [
      "Invitation-based authentication & Better Auth database sessions",
      "Role-based dashboards for managers, technicians, and clients",
      "Technician mobile app via Capacitor / Android",
      "GPS & selfie attendance verification",
      "Daily work reporting and leave management",
      "Water sample & testing parameter records",
      "Emergency notifications & document management",
      "Manager review, rejection/resubmission & client monitoring",
    ],
    architecture: [
      { layer: "Web & App", detail: "Next.js, React, TypeScript packaged for Android with Capacitor." },
      { layer: "Authentication", detail: "Better Auth with database-backed sessions and invitation onboarding." },
      { layer: "Database", detail: "Relational MySQL schema with role-scoped queries." },
      { layer: "Notifications", detail: "SMTP email notifications and in-app alerts." },
    ],
    developmentChallenges: [
      "Enforcing strict client data isolation so authorized clients only view their own approved records.",
      "Designing reliable approval/resubmission loops for daily field reports.",
      "Keeping GPS/selfie attendance ergonomic on mobile devices.",
    ],
    implementedItems: [
      "Invitation onboarding & role-based dashboards",
      "Attendance, daily reporting, water testing & leave workflows",
      "Manager approval queues & client monitoring",
      "Authorized production portal at cube.multo.dev",
    ],
    plannedItems: [
      "Continued operational refinements as requested by stakeholders",
    ],
    outcome: null,
    liveUrl: "https://cube.multo.dev",
    coverImage: "/projects/water-management/cover.jpg",
    visualType: "conceptual",
    visualCaption: "Conceptual dashboard & mobile illustration using 100% synthetic data. No private records, selfies, or GPS coordinates shown.",
    galleryImages: ["/projects/water-management/cover.jpg"],
    mobileImages: [],
    isFeatured: true,
    workflowTitle: "Field operations workflow",
    workflowSubtitle: "End-to-end onboarding, field submission, manager review, and client monitoring cycle.",
    workflow: [
      { id: "invite", step: "01", title: "Invitation & Activation", detail: "Manager sends a secure invitation; technician activates account.", status: "implemented" },
      { id: "attendance", step: "02", title: "GPS & Selfie Attendance", detail: "Field technician records verified check-in before shift.", status: "implemented" },
      { id: "activity", step: "03", title: "Daily Field & Water Data", detail: "Submits daily work logs, water sample records, and test parameters.", status: "implemented" },
      { id: "review", step: "04", title: "Manager Verification", detail: "Manager reviews submissions for accuracy and completeness.", status: "implemented", branches: ["Approved", "Rejected → Resubmit"] },
      { id: "monitor", step: "05", title: "Client Monitoring & Docs", detail: "Approved reports and authorized documents become visible to clients.", status: "implemented" },
    ],
  },
  {
    id: 6,
    slug: "site-inspection-360",
    title: "360° AI-Powered Site Inspection System",
    summary:
      "An ongoing computer vision R&D project connecting 360° video capture, RTMP streaming, frame extraction, and AI-assisted inspection analysis.",
    category: "AI Solutions",
    categories: ["AI Solutions", "Applications", "Ongoing"],
    status: "in_development",
    projectType: "Ongoing Computer Vision & Video Pipeline",
    actionType: "case_study_only",
    actionNote: "In Development — Local streaming & inference pipeline prototypes under active testing.",
    clientName: "Ongoing Technical Development",
    industry: "Construction & Computer Vision",
    projectYear: "2025",
    duration: null,
    servicesProvided: ["Computer Vision", "AI Solutions", "Video Streaming Pipeline"],
    techStack: ["Insta360 X5", "Python", "OpenCV", "RTMP", "MediaMTX", "Deep Learning"],
    overview:
      "An ongoing engineering project built to streamline visual site inspections using 360-degree camera capture, live local RTMP ingestion, frame extraction, and experimental computer vision models for safety and structural review.",
    challenge:
      "Manual walkthrough inspections with standard smartphone cameras miss peripheral context and make repeatable frame-by-frame evidence review slow.",
    contribution:
      "Active technical development across local RTMP streaming setup, MediaMTX ingestion testing, Python/OpenCV frame extraction, and computer vision model experimentation.",
    approach:
      "Separating the pipeline into reliable video ingestion first, followed by modular frame extraction and targeted detection branches (person detection, PPE compliance, concrete crack analysis).",
    designProcess:
      "Dark high-contrast inspection interface concepts pairing panoramic video previews with restrained lime detection markers.",
    developmentProcess:
      "Iterative local prototyping using MediaMTX for RTMP routing and Python/OpenCV for stream ingestion and inference experiments.",
    features: [
      "360° video capture workflow via Insta360 X5",
      "Local RTMP streaming via MediaMTX",
      "Mobile-to-desktop video transmission",
      "Python & OpenCV ingestion pipeline experimentation",
      "Planned: automated PPE & helmet/vest compliance checks",
      "Planned: concrete crack segmentation & report generation",
    ],
    architecture: [
      { layer: "Capture", detail: "Insta360 X5 360° camera and mobile streaming client." },
      { layer: "Ingestion", detail: "Local RTMP stream routed through MediaMTX server." },
      { layer: "Processing", detail: "Python & OpenCV frame extraction and inference experimentation." },
      { layer: "Planned Output", detail: "Evidence snapshot selection and structured inspection report export." },
    ],
    developmentChallenges: [
      "Maintaining stable low-latency RTMP transmission from mobile devices to desktop processing.",
      "Distortion handling in panoramic equirectangular frames before object detection.",
    ],
    implementedItems: [
      "Local RTMP streaming setup",
      "Mobile-to-desktop video transmission",
      "Video ingestion via MediaMTX",
      "Python inference pipeline experimentation",
    ],
    plannedItems: [
      "Interactive inspection control interface & frame selection UI",
      "Remote streaming & automated file transfer",
      "Production PPE / helmet / safety vest detection",
      "Concrete crack segmentation & automated report generation",
    ],
    outcome: null,
    liveUrl: null,
    coverImage: "/projects/insta360/cover.jpg",
    visualType: "conceptual",
    visualCaption: "Conceptual inspection visual illustrating 360° camera capture, panoramic review, and planned detection overlays. No confidential site imagery.",
    galleryImages: ["/projects/insta360/cover.jpg"],
    mobileImages: [],
    isFeatured: true,
    workflowTitle: "360° inspection pipeline",
    workflowSubtitle: "Solid edges denote implemented prototypes; dashed stages indicate active development or planned modules.",
    workflow: [
      { id: "capture", step: "01", title: "360° Video Capture", detail: "Insta360 X5 captures panoramic footage relayed via mobile app.", status: "implemented" },
      { id: "rtmp", step: "02", title: "RTMP & MediaMTX", detail: "Local RTMP stream transmitted and ingested by MediaMTX server.", status: "implemented" },
      { id: "frames", step: "03", title: "Desktop Frame Extraction", detail: "Python and OpenCV ingest stream and experiment with frame extraction.", status: "in_development" },
      { id: "ai", step: "04", title: "AI Detection Pipeline", detail: "Planned modular branches for person, PPE compliance, and concrete crack analysis.", status: "planned", branches: ["Person Detection", "PPE Compliance", "Crack Analysis"] },
      { id: "report", step: "05", title: "Review & Report Export", detail: "Evidence snapshot selection, findings classification, and report generation.", status: "planned" },
    ],
  },
  {
    id: 7,
    slug: "mindtwin",
    title: "MindTwin — Wearable Health Monitoring Platform",
    summary:
      "An ongoing wearable technology project connecting Samsung Galaxy Watch4 sensor data, Android sync, Flutter UI, and SQLite health trend visualization.",
    category: "Applications",
    categories: ["Applications", "Ongoing"],
    status: "in_development",
    projectType: "Ongoing Wearable & Mobile Platform",
    actionType: "case_study_only",
    actionNote: "In Development — Prototype wearable data sync. No medical diagnosis or clinical claims.",
    clientName: "Ongoing Technical Development",
    industry: "Wearable Technology & Health Visualization",
    projectYear: "2025",
    duration: null,
    servicesProvided: ["Mobile Application Development", "Wearable Integration", "Data Visualization"],
    techStack: ["Galaxy Watch4", "Wear OS", "Android", "Flutter", "SQLite", "Backend API"],
    overview:
      "MindTwin explores connecting consumer smartwatch sensor streams from a Samsung Galaxy Watch4 through an Android communication layer into a Flutter application backed by SQLite storage for clear physiological trend visualization. No medical diagnosis or clinical validation is claimed.",
    challenge:
      "Bridging Wear OS background sensor collection reliably to a companion mobile interface while presenting heart rate and trend timelines clearly without clutter.",
    contribution:
      "Active prototyping across Wear OS sensor collection, Android-to-Flutter data handoff, local SQLite storage, and trend visualization interface.",
    approach:
      "Focusing first on reliable sensor synchronization and clean local persistence before layering any future analytical features.",
    designProcess:
      "Dark graphite UI paired with restrained lime and mint pulse lines so synthetic trend visualizations stay legible at a glance.",
    developmentProcess:
      "Iterative builds linking Wear OS, Android communication, Flutter frontend screens, and SQLite persistence.",
    features: [
      "Samsung Galaxy Watch4 (Wear OS) sensor collection",
      "Android communication bridge",
      "Flutter companion interface",
      "Heart rate synchronization & SQLite storage",
      "Health trend visualization using clear charts",
    ],
    architecture: [
      { layer: "Wearable", detail: "Samsung Galaxy Watch4 running Wear OS sensor collection." },
      { layer: "Bridge", detail: "Android communication layer forwarding heart rate readings." },
      { layer: "Mobile App", detail: "Flutter interface rendering clean trend charts." },
      { layer: "Storage", detail: "Local SQLite persistence with backend API synchronization." },
    ],
    developmentChallenges: [
      "Managing battery-friendly sensor collection and sync reliability on Wear OS.",
      "Keeping historical trend charts responsive on mobile screens.",
    ],
    implementedItems: [
      "Wearable heart rate collection & Android sync prototype",
      "Flutter UI screens with trend chart visualization",
      "SQLite persistence layer",
    ],
    plannedItems: [
      "Long-term trend comparison views",
      "Refined sync scheduling and offline resilience",
      "Future analytical summaries (non-diagnostic)",
    ],
    outcome: null,
    liveUrl: null,
    coverImage: "/projects/mindtwin/cover.jpg",
    visualType: "conceptual",
    visualCaption: "Conceptual wearable & smartphone product visual displaying synthetic demonstration BPM values only. No personal health records shown.",
    galleryImages: ["/projects/mindtwin/cover.jpg"],
    mobileImages: [],
    isFeatured: true,
    workflowTitle: "Wearable sync workflow",
    workflowSubtitle: "Pipeline from Galaxy Watch4 sensors to Flutter trend visualization. Non-diagnostic software.",
    workflow: [
      { id: "watch", step: "01", title: "Galaxy Watch4 Sensors", detail: "Wear OS app reads heart rate sensor events.", status: "implemented" },
      { id: "android", step: "02", title: "Android Sync Layer", detail: "Transfers readings reliably from watch to companion device.", status: "implemented" },
      { id: "flutter", step: "03", title: "Flutter Application", detail: "Receives incoming readings and updates user interface state.", status: "implemented" },
      { id: "storage", step: "04", title: "Backend API & SQLite", detail: "Persists structured readings for historical timeline access.", status: "in_development" },
      { id: "viz", step: "05", title: "Trend Visualization", detail: "Displays clean heart rate trend graphs for user review.", status: "in_development" },
    ],
  },
  {
    id: 8,
    slug: "rural-telemedicine",
    title: "Rural Offline Telemedicine",
    summary:
      "A patient can start with symptoms in the app or request an appointment by SMS. Doctors review the visit, and pharmacies report whether prescribed medicines are available.",
    category: "Applications",
    categories: ["Applications", "Ongoing"],
    status: "in_development",
    projectType: "Offline-First PWA & SMS Clinic Workflow",
    actionType: "case_study_only",
    actionNote: "In development · Fictional demonstration data only. Does not provide medical advice or accept bookings.",
    clientName: "Ongoing Healthcare Technology Prototype",
    industry: "Healthcare",
    projectYear: "2025",
    duration: null,
    servicesProvided: ["Offline-first PWA", "Triage", "SMS booking", "Pharmacy"],
    techStack: ["Offline-first PWA", "Triage", "SMS booking", "Pharmacy", "React 18", "TypeScript", "Firebase"],
    overview:
      "A patient with a smartphone can enter symptoms, find a doctor and choose an appointment slot. Someone with a basic phone can request a slot by text. Both routes lead to the clinic’s appointment queue. After the consultation, the doctor can share a prescription with the patient and a selected pharmacy.",
    challenge:
      "Booking a visit can be difficult when mobile data drops or a patient only has a basic phone. A second question comes after the appointment: does the pharmacy have the prescribed medicines?",
    contribution:
      "System architecture, four-role React dashboards, local rule-based triage prototype, SMS booking code mapping, and offline-first caching/queue infrastructure.",
    approach:
      "Booking by SMS and checking symptoms are separate tasks. A booking message supplies a doctor code — it does not tell the doctor how the patient feels.",
    designProcess:
      "High-contrast bilingual (English and Tamil) interface concepts built around Token #07 continuity from booking through pharmacy check.",
    developmentProcess:
      "React 18, TypeScript, Vite, Material UI, Firebase Auth, Cloud Firestore, Cloud Functions, Service Worker, and IndexedDB queue infrastructure.",
    features: [
      "Patient dashboard (app triage & SMS booking status)",
      "Doctor dashboard (queue review, notes & manual prescriptions)",
      "Pharmacy dashboard (stock search & availability status)",
      "Super Admin dashboard (SMS code desk, camps, labs & analytics)",
      "English and Tamil interface support (selected screens)",
      "Offline-first PWA caching & queued retry infrastructure",
    ],
    architecture: [
      { layer: "Interface", detail: "React 18, TypeScript, Vite, Tailwind CSS, Material UI, and React Router." },
      { layer: "Data & Roles", detail: "Firebase Authentication and Cloud Firestore with 4 separate role dashboards." },
      { layer: "Connectivity", detail: "Service worker, Firestore local cache, and IndexedDB queue infrastructure." },
      { layer: "Server Workflows", detail: "Cloud Functions for inbound SMS, confirmations, and pharmacy updates." },
    ],
    developmentChallenges: [
      "Distinguishing booking state from confirmation SMS delivery state.",
      "Separating SMS-only requests cleanly from app-based triage entries.",
    ],
    implementedItems: [
      "Four-role dashboard routes & SMS code mapping prototype",
      "Local rule-based triage & decision support review screens",
      "Pharmacy availability reporting workflow",
    ],
    plannedItems: [
      "Clinical review of triage rules",
      "End-to-end reconnection and SMS failure verification",
      "Low-bandwidth usability validation",
    ],
    outcome: null,
    liveUrl: null,
    coverImage: "/projects/rural-telemedicine/cover.jpg",
    visualType: "conceptual",
    visualCaption: "Sample workflow using fictional records only. Not clinically validated or live.",
    galleryImages: ["/projects/rural-telemedicine/cover.jpg"],
    mobileImages: [],
    isFeatured: true,
    workflowTitle: "Follow a visit",
    workflowSubtitle: "Dual entry via Patient app or Basic phone SMS merging into clinic Token #07.",
    workflow: [
      { id: "entry", step: "01", title: "App or SMS Entry", detail: "Smartphone symptoms or basic-phone BOOK 3812 message.", status: "implemented", branches: ["Patient app", "Basic phone · SMS"] },
      { id: "token", step: "02", title: "Clinic Token #07", detail: "Both routes join one queue; SMS path carries no triage data.", status: "implemented" },
      { id: "doctor", step: "03", title: "Doctor Review", detail: "Clinician reviews queue and records consultation decision.", status: "implemented" },
      { id: "rx", step: "04", title: "Prescription Update", detail: "Updates sent to patient and selected pharmacy in parallel.", status: "implemented" },
      { id: "pharm", step: "05", title: "Pharmacy Availability", detail: "Staff mark Available or Not available (no dispensing/payment).", status: "implemented" },
    ],
  },
];

export const VERIFIED_TEAM: TeamMember[] = [
  {
    id: "multhazim",
    name: "Ahamed Multhazim A",
    role: "Founder & Operations Strategy",
    title: "AI, Data Science & Mobile App Specialist",
    location: "Chennai, India",
    email: "ahamedmulthazim90@gmail.com",
    phone: "+91 9600244885",
    linkedin: "https://www.linkedin.com/in/vmakitec-services-and-tech-solutions-1b0309419/",
    github: "https://github.com/multhazim1765",
    photo: "/images/multhazim.jpeg",
    summary:
      "Founder of VMAKITEC, steering business strategy, operations, and product direction across mobile, web, AI, and offline-first software systems.",
    skills: {
      Languages: ["Python", "Dart", "SQL", "HTML", "CSS"],
      "Mobile & Tools": ["Flutter", "Git", "Power BI", "Hive", "BLoC"],
      "AI & Data": ["Machine Learning", "Data Analysis", "Data Visualization", "Pandas", "Scikit-learn", "NumPy"],
      "Business & Leadership": ["Project Management", "Team Coordination", "Event Planning"],
    },
    experience: [
      {
        role: "Founder & Developer",
        company: "VMAKITEC",
        duration: "Present",
        points: [
          "Established a registered MSME enterprise focused on delivering technology and service solutions.",
          "Spearheaded projects including MultoBill and an Offline Telemedicine System emphasizing offline-first architectures.",
        ],
      },
      {
        role: "Project Management Virtual Intern",
        company: "AdroIT Technologies",
        duration: "Dec 2025 – Feb 2026",
        points: ["Hands-on exposure to project planning, workflow structuring, and agile development processes."],
      },
      {
        role: "Web Design Intern",
        company: "SKT Software",
        duration: "May 2025 – Jun 2025",
        points: ["Designed and structured user-friendly web pages focusing on clean UI layouts and frontend development."],
      },
    ],
  },
  {
    id: "irfan",
    name: "Irfan Khan",
    role: "Data Analyst & Tech Lead",
    title: "App, Web & Data Specialist",
    location: "Chennai, India",
    email: "irfankhanjaffer@gmail.com",
    phone: "+91 7092768612",
    linkedin: "https://www.linkedin.com/in/vmakitec-services-and-tech-solutions-1b0309419/",
    github: "https://github.com/vmakitec",
    photo: "/images/irfan.jpeg",
    summary:
      "Tech Lead architecting mobile apps, web platforms, and end-to-end data pipelines with Python, SQL, PostgreSQL, and Power BI.",
    skills: {
      "App & Web": ["Flutter", "React", "Node.js", "HTML", "CSS", "JavaScript"],
      "Languages & Tools": ["Python", "SQL", "PostgreSQL", "GitHub"],
      "Data & Analytics": ["Excel", "Power BI", "Tableau", "Pandas", "NumPy", "Matplotlib"],
    },
    experience: [
      {
        role: "Tech Lead",
        company: "VMAKITEC",
        duration: "Present",
        points: [
          "Architecting solutions across mobile, web, and data analytics domains.",
          "Building interactive visual reports and Power BI dashboards for stakeholders.",
        ],
      },
    ],
  },
  {
    id: "abu",
    name: "Abu Aaseem K",
    role: "Web Developer & Financial Manager",
    title: "Data, Finance & Strategy Professional",
    location: "Chennai, India",
    email: "aaseemabu@gmail.com",
    phone: "+91 9043335392",
    linkedin: "https://www.linkedin.com/in/vmakitec-services-and-tech-solutions-1b0309419/",
    github: "https://github.com/vmakitec",
    photo: "/images/abu.jpeg",
    summary:
      "Bridges AI and full-stack software development with financial planning, budgeting, and strategic marketing at VMAKITEC.",
    skills: {
      Languages: ["Python", "Java", "SQL", "Dart", "JavaScript"],
      "Business & Strategy": ["Financial Planning", "Digital Marketing", "Market Research", "Budgeting"],
      "AI / ML": ["Machine Learning", "Sentiment Analysis", "Anomaly Detection", "Risk Modelling", "Gemini AI"],
      Frameworks: ["FastAPI", "Flutter", "Node.js"],
    },
    experience: [
      {
        role: "Finance, Marketing & Tech Lead",
        company: "VMAKITEC",
        duration: "Present",
        points: [
          "Directing financial planning, budgeting, and strategic marketing initiatives.",
          "Architecting and deploying intelligent software systems including NLP pipelines and risk models.",
        ],
      },
    ],
  },
  {
    id: "farook",
    name: "Mohammed Farook M",
    role: "App Developer & Technical Co-Lead",
    title: "AI & Data Science Expert",
    location: "Chennai, India",
    email: "farook140506@gmail.com",
    phone: "+91 78458 25785",
    linkedin: "https://www.linkedin.com/in/vmakitec-services-and-tech-solutions-1b0309419/",
    github: "https://github.com/vmakitec",
    photo: "/images/profile.jpeg",
    summary:
      "Developer guiding web, mobile, and AI/ML products from initial concepts to live deployments across hackathons, consulting, and client projects.",
    skills: {
      Languages: ["Python", "Dart", "SQL"],
      "AI / ML": ["Machine Learning", "Deep Learning", "CNN", "LSTM", "YOLOv8"],
      Frameworks: ["FastAPI", "Streamlit", "Flutter", "TensorFlow", "TensorFlow.js", "Chart.js", "D3.js"],
      "Data & Tools": ["Power BI", "Pandas", "Matplotlib", "Git", "Firebase", "SQLite"],
    },
    experience: [
      {
        role: "Tech Developer",
        company: "VMAKITEC",
        duration: "Present",
        points: ["Developing scalable web and AI applications tailored to business challenges."],
      },
    ],
  },
  {
    id: "faazil",
    name: "Mohamed Abdul Faazil A",
    role: "Full Stack Developer & AI Engineer",
    title: "MERN Stack, AI & Cloud Specialist",
    location: "Chennai, India",
    email: "mohamedabdulfaazil@gmail.com",
    phone: "+91 9445328586",
    linkedin: "https://www.linkedin.com/in/vmakitec-services-and-tech-solutions-1b0309419/",
    github: "https://github.com/vmakitec",
    photo: "/images/faazil.jpeg",
    summary:
      "Full-stack engineer combining React.js, Node.js, AI/ML integration, and cloud/DevOps workflows with AWS, Azure, Docker, and Terraform.",
    skills: {
      Languages: ["JavaScript (ES6+)", "Python", "Java", "C", "C++"],
      Frontend: ["React.js", "Angular", "HTML5", "CSS3", "Tailwind CSS"],
      "Backend & APIs": ["Node.js", "Express.js", "RESTful APIs", "System Architecture"],
      "Databases & Cloud": ["MongoDB", "PostgreSQL", "SQL", "AWS", "Azure", "Docker", "Terraform"],
    },
    experience: [
      {
        role: "Full Stack & AI Engineer",
        company: "VMAKITEC",
        duration: "Present",
        points: [
          "Building scalable web applications combining React.js frontends with backend APIs and AI integrations.",
          "Managing cloud infrastructure and deployment workflows with AWS, Azure, Docker, and Terraform.",
        ],
      },
    ],
  },
];

export const PROCESS_STEPS = [
  {
    number: "01",
    title: "Understand",
    description:
      "We start by listening — clarifying business objectives, constraints, target users, and how success will be measured before proposing software.",
  },
  {
    number: "02",
    title: "Research",
    description:
      "We audit existing workflows, competitive benchmarks, technical requirements, and integration dependencies so architectural decisions stay grounded.",
  },
  {
    number: "03",
    title: "Design",
    description:
      "Information architecture, wireframes, responsive editorial layouts, and component systems crafted for legibility, contrast, and effortless interaction.",
  },
  {
    number: "04",
    title: "Develop",
    description:
      "Typed frontend and backend implementation with relational MySQL persistence, role-based security, and clean, maintainable code.",
  },
  {
    number: "05",
    title: "Test",
    description:
      "Cross-viewport responsive checks, end-to-end Playwright workflows, validation edge cases, and permission boundary verification.",
  },
  {
    number: "06",
    title: "Launch",
    description:
      "Controlled deployment with database migration checks, environment verification, SEO metadata, sitemap, and rollback readiness.",
  },
  {
    number: "07",
    title: "Support",
    description:
      "Ongoing maintenance, feature iterations, performance monitoring, and direct technical collaboration as your business grows.",
  },
];

export const TECH_STACK_CATEGORIES = [
  {
    category: "Frontend",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "HTML5", "CSS3", "JavaScript"],
  },
  {
    category: "Backend",
    items: ["Node.js", "Express.js", "FastAPI", "Laravel", "RESTful APIs", "Zod"],
  },
  {
    category: "Mobile",
    items: ["Flutter", "Dart", "Capacitor", "Android", "Wear OS"],
  },
  {
    category: "Artificial Intelligence",
    items: ["Python", "OpenCV", "Scikit-learn", "TensorFlow", "Gemini AI", "YOLOv8"],
  },
  {
    category: "Databases",
    items: ["MySQL", "PostgreSQL", "MongoDB", "SQLite", "Supabase"],
  },
  {
    category: "Cloud & Deployment",
    items: ["AWS", "Azure", "Docker", "Terraform", "Vercel", "GitHub"],
  },
  {
    category: "Design",
    items: ["UI/UX Systems", "Wireframing", "Prototyping", "Power BI", "Tableau"],
  },
  {
    category: "3D & Video",
    items: ["WebGL", "Interactive 3D", "Insta360 X5", "RTMP", "MediaMTX"],
  },
];
