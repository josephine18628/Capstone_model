"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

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
    // Focus on the search input after the modal is shown
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
  };

  const handleCloseExplore = () => {
    setShowExplore(false);
    setSearchQuery("");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to research graph page with the search query
      router.push(`/research-graph?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Video loop control: start at 6s, end at 32s, loop indefinitely
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      // Loop back to 6s when reaching 32s
      if (video.currentTime >= 32) {
        video.currentTime = 6;
      }
    };

    const handleLoadedMetadata = () => {
      // Start video at 6 seconds when metadata is loaded
      video.currentTime = 6;
      video.play().catch(() => {
        // Autoplay may be blocked, but that's okay
      });
    };

    const handleSeeked = () => {
      // Ensure video continues playing after seeking
      if (video.paused && video.currentTime >= 6 && video.currentTime < 32) {
        video.play().catch(() => {
          // Autoplay may be blocked
        });
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('seeked', handleSeeked);

    // Set initial time when video is ready
    if (video.readyState >= 1) {
      video.currentTime = 6;
    }

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('seeked', handleSeeked);
    };
  }, []);

  const faqs = [
    {
      question: "What is Kowari?",
      answer: "Kowari is an AI-powered platform designed to assist 3rd and 4th-year university students in discovering, planning, and executing high-quality capstone projects. The platform leverages intelligent idea generation, real-time collaboration tools, and comprehensive project management features."
    },
    {
      question: "How does the AI idea generation work?",
      answer: "Kowari uses advanced technology to generate validated capstone ideas tailored to each student's major and preferences. The platform cross-references historical capstone data and current market trends to ensure ideas are both original and feasible. Students receive multiple validated options with detailed explanations."
    },
    {
      question: "Can I collaborate with my team on Kowari?",
      answer: "Yes! Kowari provides a unified workspace where team members can collaborate in real-time. Shared documents, task management, and communication tools are all integrated, allowing team members to work together seamlessly with automatic synchronization and version control."
    },
    {
      question: "What types of projects can I create?",
      answer: "Kowari supports three main capstone categories: Entrepreneurship (business creation and market analysis), Thesis (academic research and literature review), and Applied (practical implementation and software/hardware development). The platform is designed for 10 different academic majors."
    }
  ];

  return (
    <div className="antialiased bg-body text-body font-body">
      {/* Header/Navigation */}
      <section className="relative bg-white border-b border-gray-100">
        <nav className="py-4 lg:py-6">
          <div className="container mx-auto px-4">
            <div className="relative flex items-center justify-between">
              <a className="inline-flex items-center hover:opacity-80 transition-opacity" href="/">
                <span className="text-black text-2xl font-bold">Kowari</span>
              </a>
              <ul className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 hidden md:flex items-center gap-8">
                <li>
                  <button 
                    onClick={handleExploreClick}
                    className="inline-block text-black hover:text-gray-600 font-medium transition-colors"
                  >
                    Explore
                  </button>
                </li>
                <li>
                  <a className="inline-block text-black hover:text-gray-600 font-medium transition-colors" href="/why">
                    Why Kowari?
                  </a>
                </li>
                <li>
                  <a className="inline-block text-black hover:text-gray-600 font-medium transition-colors" href="/features">
                    Features
                  </a>
                </li>
                <li>
                  <a className="inline-block text-black hover:text-gray-600 font-medium transition-colors" href="/workflow">
                    Workflow
                  </a>
                </li>
              </ul>
              <div className="flex items-center gap-4">
                <a
                  href="https://tally.so/r/ODl9EY"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden md:inline-flex py-2.5 px-5 items-center justify-center text-sm font-medium rounded-full transition duration-200 bg-black text-white hover:bg-gray-900"
                >
                  Join Waitlist
                </a>
                <button
                  className="md:hidden text-black hover:text-gray-600 transition-colors"
                  onClick={() => setMobileNavOpen(!mobileNavOpen)}
                  aria-label="Toggle menu"
                >
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5.19995 23.2H26.7999" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M5.19995 16H26.7999" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M5.19995 8.79999H26.7999" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <div 
          className="relative pt-18 pb-24 sm:pb-32 lg:pt-36 lg:pb-62 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/herosection.png)' }}
        >
          <div className="container mx-auto px-4 relative">
            <div className="max-w-lg xl:max-w-xl mx-auto text-center">
              <h1 className="font-heading text-5xl xs:text-7xl xl:text-8xl tracking-tight text-black mb-8">
                Final Project Success is Here.
              </h1>
              <p className="max-w-md xl:max-w-none text-lg text-gray-700 mb-10">
                Tired of juggling multiple tools, struggling to find original ideas, and drowning in research? Kowari brings everything together validated idea generation, automated research, document creation, and seamless team collaboration in one unified platform that actually works.
              </p>
              <a
                className="inline-flex py-4 px-6 items-center justify-center text-lg font-medium rounded-full transition duration-200 shadow-lg z-10 relative"
                href="https://tally.so/r/ODl9EY"
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundColor: '#000000', color: '#ffffff', border: '2px solid #000000' }}
              >
                Join the Waitlist
              </a>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className={`fixed top-0 left-0 bottom-0 w-full xs:w-5/6 xs:max-w-md z-50 ${mobileNavOpen ? 'block' : 'hidden'}`}>
          <div className="fixed inset-0 bg-black opacity-20" onClick={() => setMobileNavOpen(false)}></div>
          <nav className="relative flex flex-col py-7 px-10 w-full h-full bg-white overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <a className="inline-flex items-center" href="/" onClick={() => setMobileNavOpen(false)}>
                <span className="text-black text-xl font-bold">Kowari</span>
              </a>
              <div className="flex items-center">
                <button onClick={() => setMobileNavOpen(false)} aria-label="Close menu">
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M23.2 8.79999L8.80005 23.2M8.80005 8.79999L23.2 23.2" stroke="#1D1F1E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="pt-8 pb-12 mb-auto">
              <ul className="flex flex-col gap-6">
                <li>
                  <button 
                    className="inline-block text-black hover:text-gray-700 font-medium text-lg transition-colors" 
                    onClick={() => {
                      setMobileNavOpen(false);
                      handleExploreClick();
                    }}
                  >
                    Explore
                  </button>
                </li>
                <li>
                  <a 
                    className="inline-block text-black hover:text-gray-700 font-medium text-lg transition-colors" 
                    href="/why"
                    onClick={() => setMobileNavOpen(false)}
                  >
                    Why Kowari?
                  </a>
                </li>
                <li>
                  <a 
                    className="inline-block text-black hover:text-gray-700 font-medium text-lg transition-colors" 
                    href="/features"
                    onClick={() => setMobileNavOpen(false)}
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a 
                    className="inline-block text-black hover:text-gray-700 font-medium text-lg transition-colors" 
                    href="/workflow"
                    onClick={() => setMobileNavOpen(false)}
                  >
                    Workflow
                  </a>
                </li>
              </ul>
              <div className="mt-8 pt-8 border-t border-gray-200 flex flex-col gap-4">
                <a
                  href="https://tally.so/r/ODl9EY"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex py-3 px-6 items-center justify-center text-base font-medium rounded-full transition duration-200 bg-black text-white hover:bg-gray-900"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Join Waitlist
                </a>
              </div>
            </div>
          </nav>
        </div>
      </section>

      {/* Video Section */}
      <section className="pb-12 lg:pb-24 -mt-5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <video
              ref={videoRef}
              src="/kowari.mp4"
              autoPlay
              muted
              playsInline
              className="w-full h-auto rounded-lg shadow-lg"
            />
          </div>
        </div>
      </section>

      {/* Challenges & Solutions Section */}
      <section className="py-12 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-black mb-4">
                Why Kowari Exists
              </h2>
              <p className="text-lg text-gray-700 max-w-2xl mx-auto">
                Capstone projects shouldn't be a source of stress. We've built Kowari to address the real challenges students face and transform the capstone experience.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              {/* Challenge Cards */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-black mb-6">The Challenges</h3>
                
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <h4 className="text-xl font-bold text-black mb-3">Finding Original Ideas</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Students struggle to discover capstone ideas that are both original and feasible. Without access to historical data or validation tools, many choose ideas that have been done countless times before.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <h4 className="text-xl font-bold text-black mb-3">Lack of Validation</h4>
                  <p className="text-gray-700 leading-relaxed">
                    There's no way to know if a project concept has been attempted before, whether it's feasible given timeline and resources, or if it meets quality standards expected by institutions.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <h4 className="text-xl font-bold text-black mb-3">Research Overwhelm</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Students spend countless hours searching for relevant papers, managing citations, and organizing research materials time that could be spent on actual project development.
                  </p>
                </div>
              </div>

              {/* Solution Cards */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-black mb-6">How Kowari Solves Them</h3>
                
                <div className="bg-gray-100 p-6 rounded-xl border border-gray-200">
                  <h4 className="text-xl font-bold text-black mb-3">Intelligent Idea Generation</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Kowari generates validated capstone ideas tailored to your major and preferences, cross-referencing historical data and current trends to ensure originality and feasibility.
                  </p>
                </div>

                <div className="bg-gray-100 p-6 rounded-xl border border-gray-200">
                  <h4 className="text-xl font-bold text-black mb-3">Comprehensive Validation</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Every idea goes through rigorous validation checking originality, feasibility, resource requirements, and alignment with academic standards giving you confidence in your selection.
                  </p>
                </div>

                <div className="bg-gray-100 p-6 rounded-xl border border-gray-200">
                  <h4 className="text-xl font-bold text-black mb-3">Automated Research & Documentation</h4>
                  <p className="text-gray-700 leading-relaxed">
                    The platform automates research gathering, citation management, and documentation tasks, so you can focus on developing your project rather than spending hours on administrative work.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Additional Challenge */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h4 className="text-xl font-bold text-black mb-3">Collaboration Difficulties</h4>
                <p className="text-gray-700 leading-relaxed">
                  Team-based projects struggle with version control, real-time collaboration, and maintaining consistency. Without proper tools, team members work in isolation, leading to miscommunication and fragmented deliverables.
                </p>
              </div>

              {/* Additional Solution */}
              <div className="bg-gray-100 p-6 rounded-xl border border-gray-200">
                <h4 className="text-xl font-bold text-black mb-3">Seamless Team Collaboration</h4>
                <p className="text-gray-700 leading-relaxed">
                  Kowari provides a unified workspace with real-time collaboration, shared documents, task management, and integrated communication tools all synchronized automatically with transparent version control.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap -mx-4">
            <div className="w-full sm:w-1/2 md:w-1/4 px-4 mb-10 md:mb-0">
              <div className="text-center">
                <h5 className="text-2xl xs:text-3xl lg:text-4xl xl:text-5xl mb-4">0</h5>
                <span className="text-base lg:text-lg text-gray-700">Ideas Generated</span>
              </div>
            </div>
            <div className="w-full sm:w-1/2 md:w-1/4 px-4 mb-10 md:mb-0">
              <div className="text-center">
                <h5 className="text-2xl xs:text-3xl lg:text-4xl xl:text-5xl mb-4">0</h5>
                <span className="text-base lg:text-lg text-gray-700">Active Projects</span>
              </div>
            </div>
            <div className="w-full sm:w-1/2 md:w-1/4 px-4 mb-10 sm:mb-0">
              <div className="text-center">
                <h5 className="text-2xl xs:text-3xl lg:text-4xl xl:text-5xl mb-4">0%</h5>
                <span className="text-base lg:text-lg text-gray-700">Success Rate</span>
              </div>
            </div>
            <div className="w-full sm:w-1/2 md:w-1/4 px-4">
              <div className="text-center">
                <h5 className="text-2xl xs:text-3xl lg:text-4xl xl:text-5xl mb-4">24/7</h5>
                <span className="text-base lg:text-lg text-gray-700">AI Support</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="p-4 bg-white">
        <div className="pt-16 pb-24 px-5 xs:px-8 xl:px-12 rounded-3xl" style={{ backgroundColor: '#e5e7eb' }}>
          <div className="container mx-auto px-4">
            <div className="flex mb-4 items-center">
              <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="4" cy="4" r="4" fill="#000000" />
              </svg>
              <span className="inline-block ml-2 text-sm font-medium text-black">Features</span>
            </div>
            <div className="border-t border-gray-300 pt-14">
              <h1 className="font-heading text-4xl sm:text-6xl mb-24" id="features">
                AI-Powered Capstone Excellence
              </h1>
              <div className="flex flex-wrap -mx-4">
                <div className="w-full sm:w-1/2 px-4 mb-16">
                  <div>
                    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M0 8C0 3.58172 3.58172 0 8 0H40C44.4183 0 48 3.58172 48 8V40C48 44.4183 44.4183 48 40 48H8C3.58172 48 0 44.4183 0 40V8Z" fill="white" />
                      <path d="M12 24L18 18L24 22L36 10" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="36" cy="10" r="2" fill="#000000" />
                      <circle cx="24" cy="22" r="2" fill="#000000" />
                      <circle cx="18" cy="18" r="2" fill="#000000" />
                      <circle cx="12" cy="24" r="2" fill="#000000" />
                      <path d="M12 36H36" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <div className="mt-6">
                      <h5 className="text-2xl font-medium mb-3">AI Idea Generation</h5>
                      <p className="mb-6">
                        Generate innovative capstone project ideas using advanced AI models. Get personalized suggestions based on your major, interests, and current trends in technology and research.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="w-full sm:w-1/2 px-4 mb-16">
                  <div>
                    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M0 8C0 3.58172 3.58172 0 8 0H40C44.4183 0 48 3.58172 48 8V40C48 44.4183 44.4183 48 40 48H8C3.58172 48 0 44.4183 0 40V8Z" fill="white" />
                      <path d="M14 34L14 28" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                      <path d="M20 34L20 22" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                      <path d="M26 34L26 16" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                      <path d="M32 34L32 12" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                      <path d="M10 36H38" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <div className="mt-6">
                      <h5 className="text-2xl font-medium mb-3">Academic Research</h5>
                      <p className="mb-6">
                        Access cutting-edge research from Semantic Scholar, arXiv, and CORE. Get AI-powered summaries, citations, and insights to build strong academic foundations for your projects.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="w-full sm:w-1/2 px-4 mb-16 sm:mb-0">
                  <div>
                    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M0 8C0 3.58172 3.58172 0 8 0H40C44.4183 0 48 3.58172 48 8V40C48 44.4183 44.4183 48 40 48H8C3.58172 48 0 44.4183 0 40V8Z" fill="white" />
                      <rect x="14" y="10" width="20" height="14" rx="2" stroke="#000000" strokeWidth="2" fill="none" />
                      <path d="M18 28L18 32" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                      <path d="M30 28L30 32" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                      <path d="M14 32H34" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                      <circle cx="24" cy="17" r="2" fill="#000000" />
                      <path d="M20 17L28 17" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <div className="mt-6">
                      <h5 className="text-2xl font-medium mb-3">Team Collaboration</h5>
                      <p className="mb-6">
                        Work seamlessly with your capstone team using real-time collaborative editing, task management, and integrated communication tools designed for academic projects.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="w-full sm:w-1/2 px-4">
                  <div>
                    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M0 8C0 3.58172 3.58172 0 8 0H40C44.4183 0 48 3.58172 48 8V40C48 44.4183 44.4183 48 40 48H8C3.58172 48 0 44.4183 0 40V8Z" fill="white" />
                      <circle cx="24" cy="20" r="8" stroke="#000000" strokeWidth="2" fill="none" />
                      <path d="M24 16V20L27 22" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M18 30H30" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                      <path d="M16 34H32" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                      <path d="M20 38H28" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <div className="mt-6">
                      <h5 className="text-2xl font-medium mb-3">Document Generation</h5>
                      <p className="mb-6">
                        Create professional project documentation with AI assistance. Generate PRDs, technical specs, research papers, and presentations tailored to industry standards.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 lg:py-24 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto mb-24 text-center">
            <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl tracking-sm mb-16" id="how-it-works">
              Transforming Capstone Projects Through AI Excellence
            </h1>
            <a
              className="inline-flex py-4 px-6 items-center justify-center text-lg font-medium rounded-full transition duration-200 shadow-lg z-10 relative"
              href="https://tally.so/r/ODl9EY"
              target="_blank"
              rel="noopener noreferrer"
              style={{ backgroundColor: '#000000', color: '#ffffff', border: '2px solid #000000' }}
            >
              Join the Waitlist
            </a>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h1 className="font-heading text-6xl mb-6">FAQ</h1>
            <p className="text-gray-700">Common questions about using Kowari for your capstone project.</p>
          </div>
          <div className="max-w-4xl mx-auto">
            {faqs.map((faq, index) => (
              <div key={index} className="mb-4 shadow-md rounded-2xl overflow-hidden">
                <button
                  className="flex w-full py-6 px-8 items-start justify-between text-left hover:bg-gray-50 transition-colors"
                  onClick={() => toggleFAQ(index)}
                >
                  <div className="pr-5 flex-1">
                    <h5 className="text-lg font-medium">{faq.question}</h5>
              </div>
                  <div className="flex-shrink-0 ml-4">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className={`transform transition-transform ${openFAQ === index ? 'rotate-45' : ''}`}
                    >
                      <path
                        d="M12 5V19M5 12H19"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
            </div>
                </button>
                {openFAQ === index && (
                  <div className="px-8 pb-6 pt-0">
                    <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
              </div>
                )}
              </div>
             ))}
          </div>
        </div>
      </section>

      {/* Data Sources Section */}
      <section className="py-12 lg:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <div className="flex justify-center mb-6">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 8C0 3.58172 3.58172 0 8 0H40C44.4183 0 48 3.58172 48 8V40C48 44.4183 44.4183 48 40 48H8C3.58172 48 0 44.4183 0 40V8Z" fill="#E5E7EB" />
                  <path d="M13.676 15.5617C11.7951 17.8602 10.6666 20.7983 10.6666 24C10.6666 27.2017 11.7951 30.1398 13.6761 32.4383L18.9201 27.1943C18.3372 26.2694 18 25.174 18 24C18 22.8259 18.3372 21.7306 18.92 20.8057L13.676 15.5617Z" fill="#000000" />
                  <path d="M15.5616 13.6761L20.8056 18.9201C21.7306 18.3372 22.8259 18 24 18C25.174 18 26.2694 18.3372 27.1943 18.9201L32.4383 13.6761C30.1398 11.7951 27.2017 10.6666 24 10.6666C20.7982 10.6666 17.8601 11.7951 15.5616 13.6761Z" fill="#000000" />
                  <path d="M34.3239 15.5617L29.0799 20.8057C29.6628 21.7307 30 22.8259 30 24C30 25.174 29.6627 26.2693 29.0799 27.1943L34.3238 32.4383C36.2048 30.1398 37.3333 27.2017 37.3333 24C37.3333 20.7983 36.2048 17.8602 34.3239 15.5617Z" fill="#000000" />
                  <path d="M32.4382 34.3239L27.1942 29.0799C26.2693 29.6628 25.174 30 24 30C22.8259 30 21.7307 29.6628 20.8057 29.0799L15.5617 34.3239C17.8602 36.2048 20.7983 37.3333 24 37.3333C27.2016 37.3333 30.1397 36.2048 32.4382 34.3239Z" fill="#000000" />
                </svg>
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl mb-4 text-black">
                Research Data Sources
              </h2>
              <p className="text-gray-700 max-w-xl mx-auto">
                Kowari integrates multiple academic and web research APIs to provide comprehensive, up-to-date information for your capstone projects.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Semantic Scholar - Large card */}
              <div className="md:col-span-2 bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-2">Semantic Scholar</h3>
                <p className="text-sm text-gray-500 mb-4">200M+ academic papers</p>
                <p className="text-gray-700">
                  Access citation graphs, author networks, and paper metrics from one of the largest academic databases. Comprehensive coverage across all research fields.
                </p>
              </div>

              {/* arXiv - Medium card */}
              <div className="bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-2">arXiv</h3>
                <p className="text-sm text-gray-500 mb-4">2M+ STEM papers</p>
                <p className="text-gray-700">
                  Full-text access to preprint manuscripts and research papers in science, technology, engineering, and mathematics.
                </p>
              </div>

              {/* CORE - Medium card */}
              <div className="bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-2">CORE</h3>
                <p className="text-sm text-gray-500 mb-4">200M+ open access papers</p>
                <p className="text-gray-700">
                  Comprehensive open access research repository with full-text content when available.
                </p>
                  </div>

              {/* Web Search - Large card */}
              <div className="md:col-span-2 bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-2">Web Search</h3>
                <p className="text-sm text-gray-500 mb-4">Real-time web search</p>
                <p className="text-gray-700">
                  Advanced web search API for market research, current trends, and real-time information gathering. Get up-to-date insights for your project validation.
                </p>
                </div>

              {/* Google Dataset Search - Medium card */}
              <div className="bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-2">Google Dataset</h3>
                <p className="text-sm text-gray-500 mb-4">Millions of datasets</p>
                <p className="text-gray-700">
                  Comprehensive dataset discovery across thousands of repositories worldwide. Find structured data for any research domain.
                </p>
              </div>

              {/* Kaggle - Medium card */}
              <div className="bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-2">Kaggle</h3>
                <p className="text-sm text-gray-500 mb-4">100K+ datasets</p>
                <p className="text-gray-700">
                  Access curated datasets from the world's largest data science community. Machine learning datasets, competitions, and real-world data.
                </p>
              </div>

              {/* World Bank - Medium card */}
              <div className="bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-2">World Bank</h3>
                <p className="text-sm text-gray-500 mb-4">Global development data</p>
                <p className="text-gray-700">
                  Economic indicators, development statistics, and country-level data covering global development metrics and trends.
                </p>
              </div>

              {/* IMF - Medium card */}
              <div className="bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-2">IMF</h3>
                <p className="text-sm text-gray-500 mb-4">International financial data</p>
                <p className="text-gray-700">
                  International Monetary Fund datasets including economic outlooks, financial stability reports, and global economic indicators.
                </p>
              </div>

              {/* Market Sources - Large card */}
              <div className="md:col-span-2 bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-2">Market & Data Sources</h3>
                <p className="text-sm text-gray-500 mb-4">Comprehensive data ecosystem</p>
                <p className="text-gray-700">
                  Additional access to government data portals, open data initiatives, research institutions, and specialized market intelligence sources for complete project coverage.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 lg:py-16 bg-white overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="font-bold text-black" style={{ fontSize: 'clamp(4rem, 20vw, 12rem)' }}>KOWARI</h2>
          </div>
        </div>
      </footer>

      {/* Explore Search Modal - Google-like */}
      {showExplore && (
        <div 
          className="fixed inset-0 z-50 flex items-start justify-center pt-32 bg-white"
          onClick={handleCloseExplore}
        >
          <div 
            className="w-full max-w-2xl px-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Logo/Title */}
            <div className="text-center mb-8">
              <h1 className="text-6xl font-bold text-black mb-2">Kowari</h1>
              <p className="text-gray-600">Explore research topics</p>
            </div>

            {/* Search Form */}
            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="relative group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search any research topic..."
                  className="w-full pl-12 pr-12 py-4 text-lg border-2 border-gray-300 rounded-full focus:outline-none focus:border-black transition-colors shadow-lg hover:shadow-xl"
                  autoComplete="off"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>

              {/* Search Buttons */}
              <div className="flex justify-center gap-4 mt-8">
                <button
                  type="submit"
                  disabled={!searchQuery.trim()}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  Explore Research
                </button>
                <button
                  type="button"
                  onClick={handleCloseExplore}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>

            {/* Suggestions */}
            <div className="mt-12 text-center">
              <p className="text-sm text-gray-500 mb-4">Try searching for:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {[
                  "Machine learning applications",
                  "Blockchain technology",
                  "Climate change solutions",
                  "Healthcare AI",
                  "Quantum computing"
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setSearchQuery(suggestion)}
                    className="px-4 py-2 text-sm bg-gray-50 text-gray-700 rounded-full hover:bg-gray-100 transition-colors border border-gray-200"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Close button (top right) */}
          <button
            onClick={handleCloseExplore}
            className="absolute top-6 right-6 p-2 text-gray-500 hover:text-gray-700 transition-colors"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
