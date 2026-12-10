"use client";

import { useState } from "react";

// SVG Icon Components
const RobotIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
  </svg>
);

const MicroscopeIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

const PeopleIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const ShieldIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

const getIconComponent = (iconType: string, className?: string) => {
  switch (iconType) {
    case "robot":
      return <RobotIcon className={className} />;
    case "microscope":
      return <MicroscopeIcon className={className} />;
    case "people":
      return <PeopleIcon className={className} />;
    case "shield":
      return <ShieldIcon className={className} />;
    default:
      return null;
  }
};

export default function FeaturesPage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const features = [
    {
      category: "AI-Powered Core",
      icon: "robot",
      items: [
        {
          title: "Intelligent Idea Generation",
          description: "Generate validated, unique final project ideas tailored to your major. Our AI cross-references historical data to ensure originality and feasibility."
        },
        {
          title: "Research Paper Integration",
          description: "Automatically fetch and analyze academic papers from Semantic Scholar, arXiv, and CORE APIs. Get relevant research at your fingertips."
        },
        {
          title: "Document Generation",
          description: "AI-enhanced creation of PRDs, technical specs, thesis documents, and business plans. Save hours of writing and formatting."
        },
        {
          title: "Content Enhancement",
          description: "Paraphrasing, tone adjustment, and multilingual support to help you refine your project documentation."
        }
      ]
    },
    {
      category: "Advanced Research Capabilities",
      icon: "microscope",
      items: [
        {
          title: "Multi-Source Academic Search",
          description: "Integration with leading research databases. Search across multiple sources simultaneously for comprehensive results."
        },
        {
          title: "Automatic Summarization",
          description: "AI-powered paper summaries using advanced models. Quickly understand key findings without reading entire papers."
        },
        {
          title: "Citation Management",
          description: "Proper academic citations and source tracking. Never worry about citation formatting again."
        },
        {
          title: "Relevance Scoring",
          description: "1-10 scale assessment of paper relevance to your project. Focus on what matters most."
        }
      ]
    },
    {
      category: "Collaboration & Project Management",
      icon: "people",
      items: [
        {
          title: "Real-Time Collaboration",
          description: "Live editing, shared whiteboards, and team workspaces. Work together seamlessly, no matter where you are."
        },
        {
          title: "Role-Based Permissions",
          description: "Owner, member, helper, and viewer roles. Control access and maintain project security."
        },
        {
          title: "Task Management",
          description: "Automated task breakdown and progress tracking. Stay organized and on schedule."
        },
        {
          title: "Team Communication",
          description: "Integrated messaging and notification systems. Keep your team in sync."
        }
      ]
    },
    {
      category: "Security & Quality",
      icon: "shield",
      items: [
        {
          title: "Row-Level Security",
          description: "Supabase RLS policies for data protection. Your projects are secure and private."
        },
        {
          title: "Uniqueness Validation",
          description: "Limit identical ideas to maximum 5 students. Ensure your project stands out."
        },
        {
          title: "Academic Integrity",
          description: "Validation against historical project database. Maintain high academic standards."
        },
        {
          title: "Quality Assurance",
          description: "95% validation score benchmark. Ensure your project meets quality standards."
        }
      ]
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

      {/* Hero Section */}
      <section className="py-12 lg:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl mb-6 text-black">
              Powerful Features for Final Project Success
            </h1>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              Everything you need to create exceptional final projects. From AI-powered idea generation to seamless team collaboration.
            </p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-12 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {features.map((category, categoryIndex) => (
              <div key={categoryIndex} className="mb-16 last:mb-0">
                <div className="flex items-center gap-3 mb-8">
                  <div className="text-black">
                    {getIconComponent(category.icon, "w-10 h-10")}
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-bold text-black">
                    {category.category}
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {category.items.map((item, itemIndex) => (
                    <div key={itemIndex} className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                      <h3 className="text-xl font-bold text-black mb-3">
                        {item.title}
                      </h3>
                      <p className="text-gray-700 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 lg:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-black mb-6">
              Ready to Experience These Features?
            </h2>
            <p className="text-lg text-gray-700 mb-8">
              Join the waitlist to be among the first to access Kowari and transform your final project experience.
            </p>
            <a
              className="inline-flex py-4 px-8 items-center justify-center text-lg font-medium rounded-full transition duration-200 shadow-lg"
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

      {/* Footer */}
      <footer className="py-12 lg:py-16 bg-white overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="font-bold text-black" style={{ fontSize: 'clamp(4rem, 20vw, 12rem)' }}>KOWARI</h2>
          </div>
        </div>
      </footer>
    </div>
  );
}

