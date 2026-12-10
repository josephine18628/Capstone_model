"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Sparkles, ArrowRight, CheckCircle2, Star } from "lucide-react";
import { CardStack } from "@/components/ui/card-stack";
import { cn } from "@/lib/utils";

export default function Home() {
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [showExplore, setShowExplore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const toggleFAQ = (index: number) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  const handleExploreClick = () => {
    setShowExplore(true);
    setTimeout(() => searchInputRef.current?.focus(), 100);
  };

  const handleCloseExplore = () => {
    setShowExplore(false);
    setSearchQuery("");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/research-graph?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (video.currentTime >= 32) video.currentTime = 6;
    };

    const handleLoadedMetadata = () => {
      video.currentTime = 6;
      video.play().catch(() => {});
    };

    const handleSeeked = () => {
      if (video.paused && video.currentTime >= 6 && video.currentTime < 32) {
        video.play().catch(() => {});
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('seeked', handleSeeked);
    if (video.readyState >= 1) video.currentTime = 6;

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('seeked', handleSeeked);
    };
  }, []);

  const getSourceLogo = (name: string) => {
    switch (name) {
      case "Webflow":
        return (
          <svg className="w-8 h-8" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 64C0 28.654 28.654 0 64 0s64 28.654 64 64-28.654 64-64 64S0 99.346 0 64z" fill="#4353FF"/>
            <path d="M96.5 38.2c-5.4-8.8-15.1-14.6-26.1-14.6-11.9 0-22.2 6.6-27.6 16.4-3.7-6.6-10.7-11-18.7-11C13.2 29 4 38.2 4 49.1c0 6.5 3.1 12.3 8 15.9v0c3.1 2.3 7 3.7 11.1 3.7 10.9 0 19.8-8.9 19.8-19.8v-0.9c0-1.1-0.1-2.1-0.2-3.2 3.7-5.4 9.9-8.9 16.9-8.9 7.7 0 14.4 4.3 17.9 10.6-0.5 2.1-0.8 4.3-0.8 6.6 0 14.8 12 26.8 26.8 26.8 7.4 0 14.1-3 19-7.8 4.9-4.9 7.9-11.6 7.9-19 0-14.8-12-26.8-26.8-26.8-4.7-0.1-9.2 1.2-13.1 3.6z" fill="white"/>
          </svg>
        );
      case "Zapier":
        return (
          <svg className="w-8 h-8" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M64 0C28.7 0 0 28.7 0 64s28.7 64 64 64 64-28.7 64-64S99.3 0 64 0z" fill="#FF4A00"/>
            <path d="M82.5 45.5h-37l18.5-18.5 18.5 18.5zm0 37l-18.5 18.5-18.5-18.5h37zm-37 0V45.5L27 64l18.5 18.5zm55.5-18.5L82.5 45.5v37L101 64z" fill="white"/>
          </svg>
        );
      case "WWR":
        return (
          <svg className="w-8 h-8" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="128" height="128" fill="black"/>
            <text x="64" y="80" fontFamily="Arial, sans-serif" fontSize="42" fontWeight="bold" fill="white" textAnchor="middle">WWR</text>
          </svg>
        );
      case "Discord":
        return (
          <svg className="w-8 h-8" viewBox="0 0 127.14 96.36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z" fill="#5865F2"/>
          </svg>
        );
      case "Google Jobs":
        return (
          <svg className="w-8 h-8" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M109.6 64.2c0-3.8-.3-7.5-1-11H64v20.8h25.5c-1.1 5.9-4.4 10.9-9.4 14.2v12.2h15.2c8.9-8.2 14.3-20.3 14.3-36.2z" fill="#4285F4"/>
            <path d="M64 118c12.7 0 23.4-4.2 31.2-11.4L79.9 94.4c-4.2 2.8-9.6 4.5-15.9 4.5-12.2 0-22.6-8.2-26.3-19.3H22.1v12.6C29.9 106.7 45.8 118 64 118z" fill="#34A853"/>
            <path d="M37.7 79.6c-.9-2.8-1.4-5.7-1.4-8.6s.5-5.9 1.4-8.6V49.8H22.1C18.8 56.3 17 63.5 17 71s1.8 14.7 5.1 21.2l15.6-12.6z" fill="#FBBC05"/>
            <path d="M64 43.1c6.9 0 13.1 2.4 18 7.1l13.5-13.5C87.3 29 76.7 24 64 24c-18.2 0-34.1 11.3-41.9 25.8l15.6 12.6C41.4 51.3 51.8 43.1 64 43.1z" fill="#EA4335"/>
          </svg>
        );
      case "Slack":
        return (
          <svg className="w-8 h-8" viewBox="0 0 127 127" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M27.2 80c0 7.3-5.9 13.2-13.2 13.2S.8 87.3.8 80s5.9-13.2 13.2-13.2h13.2V80zm6.6 0c0-7.3 5.9-13.2 13.2-13.2s13.2 5.9 13.2 13.2v33c0 7.3-5.9 13.2-13.2 13.2s-13.2-5.9-13.2-13.2V80z" fill="#E01E5A"/>
            <path d="M47 27c-7.3 0-13.2-5.9-13.2-13.2S39.7.6 47 .6s13.2 5.9 13.2 13.2V27H47zm0 6.7c7.3 0 13.2 5.9 13.2 13.2s-5.9 13.2-13.2 13.2H14c-7.3 0-13.2-5.9-13.2-13.2S6.7 33.7 14 33.7H47z" fill="#36C5F0"/>
            <path d="M99.9 47c0-7.3 5.9-13.2 13.2-13.2s13.2 5.9 13.2 13.2-5.9 13.2-13.2 13.2H99.9V47zm-6.6 0c0 7.3-5.9 13.2-13.2 13.2s-13.2-5.9-13.2-13.2V14c0-7.3 5.9-13.2 13.2-13.2s13.2 5.9 13.2 13.2v33z" fill="#2EB67D"/>
            <path d="M80.1 99.9c7.3 0 13.2 5.9 13.2 13.2s-5.9 13.2-13.2 13.2-13.2-5.9-13.2-13.2V99.9h13.2zm0-6.6c-7.3 0-13.2-5.9-13.2-13.2s5.9-13.2 13.2-13.2h33.1c7.3 0 13.2 5.9 13.2 13.2s-5.9 13.2-13.2 13.2H80.1z" fill="#ECB22E"/>
          </svg>
        );
      case "Semantic Scholar":
        return (
          <svg className="w-8 h-8" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="128" height="128" fill="#1857B6"/>
            <circle cx="64" cy="45" r="18" fill="white"/>
            <path d="M40 75c0-13 11-24 24-24s24 11 24 24" stroke="white" strokeWidth="10" fill="none"/>
            <circle cx="50" cy="85" r="6" fill="white"/>
            <circle cx="78" cy="85" r="6" fill="white"/>
          </svg>
        );
      case "arXiv":
        return (
          <svg className="w-8 h-8" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="128" height="128" fill="#B31B1B"/>
            <path d="M35 40L50 80L35 90M93 40L78 80L93 90" stroke="white" strokeWidth="8" fill="none"/>
            <line x1="50" y1="50" x2="78" y2="80" stroke="white" strokeWidth="8"/>
            <line x1="78" y1="50" x2="50" y2="80" stroke="white" strokeWidth="8"/>
          </svg>
        );
      case "CORE":
        return (
          <svg className="w-8 h-8" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="128" height="128" fill="#FF6719"/>
            <circle cx="64" cy="64" r="45" fill="none" stroke="white" strokeWidth="10"/>
            <circle cx="64" cy="64" r="20" fill="white"/>
          </svg>
        );
      case "Kaggle":
        return (
          <svg className="w-8 h-8" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="128" height="128" fill="#20BEFF"/>
            <path d="M35 35h15l20 28 18-28h15L78 64l30 29H93L70 64 50 93H35l30-29L35 35z" fill="white"/>
          </svg>
        );
      case "World Bank":
        return (
          <svg className="w-8 h-8" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="128" height="128" fill="#009FDA"/>
            <circle cx="64" cy="64" r="35" fill="none" stroke="white" strokeWidth="8"/>
            <path d="M34 64h60M64 34v60" stroke="white" strokeWidth="4"/>
            <circle cx="44" cy="54" r="3" fill="white"/>
            <circle cx="84" cy="54" r="3" fill="white"/>
            <circle cx="44" cy="74" r="3" fill="white"/>
            <circle cx="84" cy="74" r="3" fill="white"/>
          </svg>
        );
      case "IMF":
        return (
          <svg className="w-8 h-8" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="128" height="128" fill="#003A70"/>
            <circle cx="64" cy="64" r="50" fill="none" stroke="white" strokeWidth="6"/>
            <text x="64" y="78" fontFamily="Arial, sans-serif" fontSize="36" fontWeight="bold" fill="white" textAnchor="middle">IMF</text>
          </svg>
        );
      default:
        return (
          <div className="w-8 h-8 bg-gray-300 flex items-center justify-center">
            <span className="text-xl font-bold">{name.charAt(0)}</span>
          </div>
        );
    }
  };

  const dataSources = [
   { name: "Semantic Scholar", description: "200M+ academic papers with citation graphs and research metrics", category: "Research" },
    { name: "arXiv", description: "2M+ STEM papers with full-text access to preprint manuscripts", category: "Research" },
    { name: "CORE", description: "200M+ open access research papers from global repositories", category: "Research" },
    { name: "Kaggle", description: "100K+ curated datasets from the data science community", category: "Datasets" },
    { name: "World Bank", description: "Global development data and economic indicators", category: "Datasets" },
    { name: "IMF", description: "International financial data and economic outlooks", category: "Datasets" }
  ];

  // Small utility to highlight the content of specific section of a testimonial content
  const Highlight = ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => {
    return (
      <span
        className={cn(
          "font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-700/[0.2] dark:text-emerald-500 px-1 py-0.5",
          className
        )}
      >
        {children}
      </span>
    );
  };

  const CARDS = [
    {
      id: 0,
      name: "Ama Mensah",
      designation: "Computer Science Student • Ashesi University",
      content: (
        <p>
          Kowari transformed my capstone experience. The <Highlight>AI idea generation</Highlight> helped me find a project that was both original and feasible, and the automated research saved me countless hours.
        </p>
      ),
    },
    {
      id: 1,
      name: "Kwame Asante",
      designation: "Engineering Student • KNUST",
      content: (
        <p>
          Working with my team on Kowari was seamless. The <Highlight>collaboration tools</Highlight> made it easy to share research and documents, and we finished our capstone ahead of schedule.
        </p>
      ),
    },
    {
      id: 2,
      name: "Akosua Boateng",
      designation: "Data Science Student • University of Ghana",
      content: (
        <p>
          The research integration features are incredible. Being able to pull from <Highlight>Semantic Scholar and arXiv</Highlight> directly into my documents streamlined my entire thesis writing process.
        </p>
      ),
    },
    {
      id: 3,
      name: "Yaw Osei",
      designation: "Mining Engineering Student • UMaT",
      content: (
        <p>
          As a mining engineering student, finding relevant data was always a challenge. Kowari's integration with <Highlight>World Bank and IMF</Highlight> data sources made my research so much easier.
        </p>
      ),
    },
  ];

  const faqs = [
    {
      question: "What is Kowari?",
      answer: "Kowari is an AI-powered platform designed to assist 3rd and 4th-year university students in discovering, planning, and executing high-quality capstone projects. The platform leverages intelligent idea generation, real-time collaboration tools, and comprehensive project management features."
    },
    {
      question: "How does the AI idea generation work?",
      answer: "Kowari uses advanced technology to generate validated capstone ideas tailored to each student's major and preferences. The platform cross-references historical capstone data and current market trends to ensure ideas are both original and feasible."
    },
    {
      question: "Can I collaborate with my team on Kowari?",
      answer: "Yes! Kowari provides a unified workspace where team members can collaborate in real-time. Shared documents, task management, and communication tools are all integrated with automatic synchronization and version control."
    },
    {
      question: "What types of projects can I create?",
      answer: "Kowari supports three main capstone categories: Entrepreneurship (business creation and market analysis), Thesis (academic research and literature review), and Applied (practical implementation and software/hardware development). The platform is designed for 10 different academic majors."
    }
  ];

  return (
    <div className="antialiased bg-white text-gray-900 font-sans">
      {/* Header/Navigation */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <nav className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            <a href="/" className="flex items-center gap-2 group">
              <img 
                src="/icon.svg" 
                alt="Kowari" 
                className="w-7 h-7"
              />
              <span className="text-xl lg:text-2xl font-semibold text-black group-hover:text-gray-700 transition-colors">
                Kowari
              </span>
            </a>

            {/* Desktop Navigation */}
            <ul className="hidden lg:flex items-center space-x-8">
              <li>
                <a href="#why" className="text-sm text-gray-800 hover:text-black font-medium transition-colors">
                  Why Kowari?
                </a>
              </li>
              <li>
                <a href="#features" className="inline-flex items-center gap-2 text-sm text-gray-800 hover:text-black font-medium transition-colors">
                  Features
                  <svg
                    className="w-4 h-4 text-gray-500"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </a>
              </li>
              <li>
                <a href="#workflow" className="text-sm text-gray-800 hover:text-black font-medium transition-colors">
                  Workflow
                </a>
              </li>
            </ul>

            <div className="flex items-center gap-6">
              <button
                onClick={handleExploreClick}
                className="hidden lg:inline-flex text-sm text-gray-800 hover:text-black font-medium transition-colors"
              >
                Explore
              </button>
              <a
                href="https://tally.so/r/ODl9EY"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 bg-white text-sm font-medium text-gray-900 hover:border-gray-300 transition-colors"
              >
                Join the waitlist
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path d="M5 12h12" stroke="currentColor" strokeWidth="2" />
                  <path d="M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" />
                </svg>
              </a>
              
              {/* Mobile Menu Button */}
              <button onClick={() => setMobileNavOpen(!mobileNavOpen)} className="lg:hidden p-2 text-gray-700 hover:text-black">
                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>
        </nav>

        {/* Mobile Navigation */}
        {mobileNavOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-white">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <img 
                    src="/icon.svg" 
                    alt="Kowari" 
                    className="w-7 h-7"
                  />
                  <span className="text-xl font-semibold">Kowari</span>
                </div>
                <button onClick={() => setMobileNavOpen(false)} className="p-2">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto p-4">
                <ul className="space-y-4">
                  <li><a href="#why" onClick={() => setMobileNavOpen(false)} className="block py-3 text-lg font-medium">Why Kowari?</a></li>
                  <li><a href="#features" onClick={() => setMobileNavOpen(false)} className="block py-3 text-lg font-medium">Features</a></li>
                  <li><a href="#workflow" onClick={() => setMobileNavOpen(false)} className="block py-3 text-lg font-medium">Workflow</a></li>
                  <li><button onClick={() => { setMobileNavOpen(false); handleExploreClick(); }} className="block w-full text-left py-3 text-lg font-medium">Explore</button></li>
                  <li className="pt-4 border-t border-gray-100"><a href="https://tally.so/r/ODl9EY" target="_blank" rel="noopener noreferrer" className="block py-3 text-lg font-medium">Join the waitlist</a></li>
                </ul>
              </nav>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-50 pt-16 pb-20 lg:pt-24 lg:pb-32">
        <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-30"></div>
        <div className="container mx-auto px-4 lg:px-8 relative">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight text-black mb-6 leading-tight">
              Final Project Success is Here.
            </h1>

            <p className="text-lg sm:text-xl lg:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Tired of juggling multiple tools, struggling to find original ideas, and drowning in research? Kowari brings everything together validated idea generation, automated research, document creation, and seamless team collaboration in one unified platform that actually works.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <a href="https://tally.so/r/ODl9EY" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 px-8 py-4 bg-black text-white font-semibold hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                Join the Waitlist
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </a>
            </div>

          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-12 bg-black text-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-8">
            <p className="text-sm font-medium text-gray-400 uppercase tracking-wide">Trusted by 1000+ students around the world</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-16 opacity-80">
            {/* Ashesi University */}
            <div className="flex items-center gap-2">
              <svg className="w-8 h-8" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="48" fill="#C8102E"/>
                <path d="M50 20l8 25h26l-21 15 8 25-21-15-21 15 8-25-21-15h26z" fill="white"/>
              </svg>
              <span className="text-xl font-semibold">Ashesi University</span>
            </div>
            
            {/* KNUST */}
            <div className="flex items-center gap-2">
              <svg className="w-8 h-8" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="100" height="100" fill="#003D7A"/>
                <circle cx="50" cy="35" r="15" fill="#FFD700"/>
                <rect x="35" y="50" width="30" height="35" fill="#FFD700"/>
              </svg>
              <span className="text-xl font-semibold">KNUST</span>
            </div>
            
            {/* University of Ghana */}
            <div className="flex items-center gap-2">
              <svg className="w-8 h-8" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M50 5L10 35v60h80V35L50 5z" fill="#002D62"/>
                <path d="M50 25l-25 18v32h50V43L50 25z" fill="#FFD700"/>
              </svg>
              <span className="text-xl font-semibold">University of Ghana</span>
            </div>
            
            {/* UMaT */}
            <div className="flex items-center gap-2">
              <svg className="w-8 h-8" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="48" fill="#8B4513"/>
                <path d="M30 50h40M50 30v40" stroke="white" strokeWidth="6"/>
                <circle cx="50" cy="50" r="12" fill="#FFD700"/>
              </svg>
              <span className="text-xl font-semibold">UMaT</span>
            </div>
          </div>
        </div>
      </section>

      {/* Unified Workspace Section */}
      <section className="py-20 lg:py-32 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block px-4 py-1.5 bg-green-100 text-green-800 text-sm font-semibold mb-6">
                UNIFIED PLATFORM
              </span>
              <h2 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-black mb-6 leading-tight">
                One hub for all your capstone needs
              </h2>
              <p className="text-lg lg:text-xl text-gray-600 mb-8 leading-relaxed">
                Manage your entire capstone journey from idea generation to final submission. Generate validated project ideas, conduct automated research, create documents, and collaborate seamlessly with your team, all in one unified platform designed specifically for students.
              </p>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-green-50 to-gray-50 p-8 shadow-2xl border border-gray-100">
                <video ref={videoRef} src="/kowari.mp4" autoPlay muted playsInline className="w-full h-auto shadow-lg" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Research Section */}
      <section className="py-20 lg:py-32 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-black mb-6">
              Explore Research Topics
            </h2>
            <p className="text-lg lg:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Discover connections between research papers, explore citation networks, and find the perfect research direction for your capstone project. Our interactive research graph helps you navigate the academic landscape with ease.
            </p>
            <a
              href="/research-graph"
              className="inline-flex items-center gap-2 px-8 py-4 bg-black text-white font-semibold hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Explore Research
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>
        </div>
      </section>

      {/* Integrations Section */}
      <section id="integrations" className="py-20 lg:py-32 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-black mb-6">
              Integrate with the best
            </h2>
            <p className="text-lg lg:text-xl text-gray-600">
              Popular integrations. Works with your favorite data sources, research tools, and integrations for an all-in-one leading web companies and services.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {dataSources.map((source, index) => (
              <div key={index} className="bg-white p-6 border border-gray-100 hover:shadow-lg transition-all hover:border-gray-200 group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center justify-center">
                    {getSourceLogo(source.name)}
                  </div>
                  <span className="text-xs font-medium text-gray-500 px-2 py-1 bg-gray-50">
                    {source.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-black mb-2">{source.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{source.description}</p>
                <button className="text-sm font-semibold text-gray-700 hover:text-black transition-colors flex items-center gap-1 group-hover:gap-2">
                  Learn more
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="py-20 lg:py-32 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-center w-full">
            <CardStack items={CARDS} />
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 lg:py-32 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-black mb-4">
              Frequently asked questions
            </h2>
            <p className="text-lg text-gray-600">Common questions about using Kowari for your capstone project.</p>
          </div>
          <div className="max-w-4xl mx-auto space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="border border-gray-200 overflow-hidden bg-white hover:shadow-md transition-shadow">
                <button onClick={() => toggleFAQ(index)} className="flex w-full items-center justify-between px-8 py-6 text-left hover:bg-gray-50 transition-colors">
                  <span className="text-lg font-semibold text-black pr-8">{faq.question}</span>
                  <svg className={`w-6 h-6 flex-shrink-0 transition-transform ${openFAQ === index ? 'rotate-45' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                </button>
                {openFAQ === index && (
                  <div className="px-8 pb-6">
                    <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-red-600 text-black py-24 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-6 text-center">
          
          {/* Small heading */}
          <p className="text-sm mb-6">#</p>
          <p className="text-lg mb-10">AI-Powered Capstone Platform</p>

          {/* Big logo text */}
          <h1 className="text-[80px] md:text-[140px] font-black leading-none tracking-tight">
            KOWARI<span className="align-super text-3xl">®</span>
          </h1>

          {/* Description */}
          <p className="mt-12 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Keep in the loop. Be the first to know about new features, 
            exciting updates, and everything else happening at Kowari. 
            Subscribe to our newsletter and join students transforming their capstone experience.
          </p>

          {/* Email line input */}
          <div className="mt-10 flex justify-center items-center">
            <div className="w-full max-w-md border-b border-black flex items-center">
              <input
                type="email"
                placeholder="your email"
                className="w-full bg-transparent py-2 outline-none placeholder-black text-center"
              />
              <button className="ml-2 text-xl">→</button>
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="absolute bottom-6 left-6 text-xs text-black">
          <p>(socials)</p>
          <p className="mt-1">IG · X · LI</p>
        </div>

        <div className="absolute bottom-6 right-6 text-xs text-black text-right">
          <p>(contact)</p>
          <p className="mt-1">HELLO@KOWARI.AI</p>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs text-black">
          2026 © Kowari. All Rights Reserved
        </div>
      </footer>

      {/* Explore Search Modal */}
      {showExplore && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-32 bg-white" onClick={handleCloseExplore}>
          <div className="w-full max-w-2xl px-4" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-8">
              <h1 className="text-6xl font-bold text-black mb-2">Kowari</h1>
              <p className="text-gray-600">Explore research topics</p>
            </div>

            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="relative group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input ref={searchInputRef} type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search any research topic..." className="w-full pl-12 pr-12 py-4 text-lg border-2 border-gray-300 focus:outline-none focus:border-black transition-colors shadow-lg hover:shadow-xl" autoComplete="off" />
                {searchQuery && (
                  <button type="button" onClick={() => setSearchQuery("")} className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-gray-600">
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>

              <div className="flex justify-center gap-4 mt-8">
                <button type="submit" disabled={!searchQuery.trim()} className="px-6 py-3 bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium">
                  Explore Research
                </button>
                <button type="button" onClick={handleCloseExplore} className="px-6 py-3 bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors font-medium">
                  Cancel
                </button>
              </div>
            </form>

            <div className="mt-12 text-center">
              <p className="text-sm text-gray-500 mb-4">Try searching for:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {["Machine learning applications", "Blockchain technology", "Climate change solutions", "Healthcare AI", "Quantum computing"].map((suggestion) => (
                  <button key={suggestion} onClick={() => setSearchQuery(suggestion)} className="px-4 py-2 text-sm bg-gray-50 text-gray-700 hover:bg-gray-100 transition-colors border border-gray-200">
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button onClick={handleCloseExplore} className="absolute top-6 right-6 p-2 text-gray-500 hover:text-gray-700 transition-colors" aria-label="Close">
            <X className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
