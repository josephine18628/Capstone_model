"use client";

import { useState } from "react";

// SVG Icon Components
const LightbulbIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const MicroscopeIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

const RocketIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const PeopleIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const DocumentIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const CheckIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const ChartIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

const BooksIcon = ({ className = "w-12 h-12" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const GearIcon = ({ className = "w-12 h-12" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const getIconComponent = (iconType: string, className?: string) => {
  switch (iconType) {
    case "lightbulb":
      return <LightbulbIcon className={className} />;
    case "microscope":
      return <MicroscopeIcon className={className} />;
    case "rocket":
      return <RocketIcon className={className} />;
    case "people":
      return <PeopleIcon className={className} />;
    case "document":
      return <DocumentIcon className={className} />;
    case "check":
      return <CheckIcon className={className} />;
    case "chart":
      return <ChartIcon className={className} />;
    default:
      return null;
  }
};

export default function WorkflowPage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<"thesis" | "applied" | null>(null);

  const thesisWorkflow = [
    {
      step: 1,
      title: "Generate & Validate Research Ideas",
      description: "Start by generating AI-powered thesis ideas tailored to your major. Our system validates each idea for originality, research feasibility, and academic alignment.",
      details: [
        "Select your major and choose Thesis as your project category",
        "AI generates multiple validated research ideas with detailed explanations",
        "Review validation scores focusing on research feasibility and originality",
        "Save your preferred research topics for later reference"
      ],
      icon: "lightbulb"
    },
    {
      step: 2,
      title: "Literature Review & Research",
      description: "Comprehensive academic research with automatic paper discovery, summarization, and citation management.",
      details: [
        "Create a research session for your thesis topic",
        "AI searches Semantic Scholar, arXiv, and CORE for relevant academic papers",
        "Get AI-powered summaries of key research findings",
        "Automatically track citations and build your reference list"
      ],
      icon: "microscope"
    },
    {
      step: 3,
      title: "Develop Research Methodology",
      description: "Structure your research approach with AI-assisted methodology development and validation.",
      details: [
        "Define your research questions and hypotheses",
        "Select appropriate research methods and data collection techniques",
        "Get guidance on methodology best practices for your field",
        "Document your research design and approach"
      ],
      icon: "chart"
    },
    {
      step: 4,
      title: "Data Collection & Analysis",
      description: "Organize your research data and analysis with collaborative tools and structured templates.",
      details: [
        "Collect and organize research data using structured templates",
        "Collaborate with advisors and team members in real-time",
        "Use AI to help identify patterns and insights in your data",
        "Document your analysis process and findings"
      ],
      icon: "chart"
    },
    {
      step: 5,
      title: "Thesis Document Generation",
      description: "AI-assisted thesis writing with proper academic formatting, citations, and structure.",
      details: [
        "Generate thesis document structure (Introduction, Literature Review, Methodology, Results, Discussion, Conclusion)",
        "AI incorporates your research findings and citations automatically",
        "Review and edit generated content with academic writing support",
        "Ensure proper formatting and citation style compliance"
      ],
      icon: "document"
    },
    {
      step: 6,
      title: "Review, Edit & Submit",
      description: "Finalize your thesis with comprehensive quality checks, citation verification, and academic review.",
      details: [
        "Review all sections for completeness and coherence",
        "Verify all citations and references are properly formatted",
        "Run final quality checks for academic rigor",
        "Export and submit your final thesis document"
      ],
      icon: "check"
    }
  ];

  const appliedWorkflow = [
    {
      step: 1,
      title: "Generate & Validate Project Ideas",
      description: "Start by generating AI-powered applied project ideas tailored to your major. Our system validates each idea for technical feasibility and implementation viability.",
      details: [
        "Select your major and choose Applied as your project category",
        "AI generates multiple validated project ideas with technical specifications",
        "Review validation scores focusing on technical feasibility and resource requirements",
        "Save your preferred project concepts for later reference"
      ],
      icon: "lightbulb"
    },
    {
      step: 2,
      title: "Research & Technical Analysis",
      description: "Gather technical resources, research existing solutions, and analyze implementation requirements.",
      details: [
        "Research existing solutions and technical approaches",
        "AI searches for relevant technical documentation and research papers",
        "Get summaries of technical papers and implementation guides",
        "Identify required technologies, tools, and resources"
      ],
      icon: "microscope"
    },
    {
      step: 3,
      title: "Project Planning & Design",
      description: "Create detailed project specifications, architecture, and implementation plan.",
      details: [
        "Create a new project from your saved idea",
        "Develop technical specifications and system architecture",
        "Plan implementation phases and milestones",
        "Set up project workspace with team members and roles"
      ],
      icon: "rocket"
    },
    {
      step: 4,
      title: "Development & Collaboration",
      description: "Build your project with real-time collaboration, version control, and task management.",
      details: [
        "Use real-time collaborative tools for code and documentation",
        "Share technical designs on interactive whiteboards",
        "Break down development into manageable tasks and sprints",
        "Track progress and communicate with your development team"
      ],
      icon: "people"
    },
    {
      step: 5,
      title: "Documentation Generation",
      description: "Create comprehensive technical documentation including PRDs, technical specs, and user guides.",
      details: [
        "Generate technical documentation (PRD, Technical Spec, API Docs, User Guide)",
        "AI incorporates your project details and technical decisions",
        "Review and edit generated documentation",
        "Export documentation in your preferred format"
      ],
      icon: "document"
    },
    {
      step: 6,
      title: "Testing, Review & Submit",
      description: "Finalize your project with testing documentation, quality assurance, and submission preparation.",
      details: [
        "Document testing procedures and results",
        "Review all technical documentation for completeness",
        "Run final quality checks and validation",
        "Export project deliverables and submit your final project"
      ],
      icon: "check"
    }
  ];

  const workflowSteps = selectedType === "thesis" ? thesisWorkflow : selectedType === "applied" ? appliedWorkflow : [];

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
              Your Final Project Workflow
            </h1>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              From idea generation to final submission, Kowari guides you through every step of your final project journey.
            </p>
          </div>
        </div>
      </section>

      {/* Project Type Selection */}
      {!selectedType && (
        <section className="py-12 lg:py-24 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-3xl sm:text-4xl font-bold text-black mb-4">
                  Select Your Project Type
                </h2>
                <p className="text-lg text-gray-700">
                  Choose the type of final project you're working on to see the tailored workflow
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button
                  onClick={() => setSelectedType("thesis")}
                  className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-all text-left group border-2 border-transparent hover:border-black"
                >
                  <div className="mb-4 text-black">
                    <BooksIcon className="w-16 h-16" />
                  </div>
                  <h3 className="text-2xl font-bold text-black mb-3">Thesis</h3>
                  <p className="text-gray-700 mb-4">
                    Academic research, literature review, and original analysis. Perfect for research-focused projects.
                  </p>
                  <div className="flex items-center text-black font-medium group-hover:gap-2 transition-all">
                    View Workflow
                    <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </button>
                <button
                  onClick={() => setSelectedType("applied")}
                  className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-all text-left group border-2 border-transparent hover:border-black"
                >
                  <div className="mb-4 text-black">
                    <GearIcon className="w-16 h-16" />
                  </div>
                  <h3 className="text-2xl font-bold text-black mb-3">Applied</h3>
                  <p className="text-gray-700 mb-4">
                    Practical implementation, software/hardware development. Perfect for hands-on technical projects.
                  </p>
                  <div className="flex items-center text-black font-medium group-hover:gap-2 transition-all">
                    View Workflow
                    <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Workflow Steps */}
      {selectedType && (
        <section className="py-12 lg:py-24 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto mb-8">
              <button
                onClick={() => setSelectedType(null)}
                className="inline-flex items-center gap-2 text-gray-600 hover:text-black transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Project Type Selection
              </button>
            </div>
            <div className="max-w-5xl mx-auto">
              <div className="space-y-12">
                {workflowSteps.map((step, index) => (
                  <div key={index} className="relative">
                    {/* Connector Line */}
                    {index < workflowSteps.length - 1 && (
                      <div className="absolute left-8 top-24 bottom-0 w-0.5 bg-gray-300 hidden md:block"></div>
                    )}
                    
                    <div className="flex gap-6">
                      {/* Step Number & Icon */}
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16 rounded-full bg-black text-white flex items-center justify-center relative z-10">
                          {getIconComponent(step.icon, "w-8 h-8")}
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 bg-white p-8 rounded-2xl shadow-sm">
                        <div className="flex items-center gap-3 mb-4">
                          <span className="text-sm font-semibold text-gray-500">STEP {step.step}</span>
                          <h2 className="text-2xl sm:text-3xl font-bold text-black">
                            {step.title}
                          </h2>
                        </div>
                        <p className="text-gray-700 mb-6 leading-relaxed">
                          {step.description}
                        </p>
                        <ul className="space-y-3">
                          {step.details.map((detail, detailIndex) => (
                            <li key={detailIndex} className="flex items-start gap-3">
                              <span className="text-black mt-1.5">•</span>
                              <span className="text-gray-700">{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Benefits Section */}
      <section className="py-12 lg:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-black mb-12 text-center">
              Why This Workflow Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-6 rounded-2xl">
                <h3 className="text-xl font-bold text-black mb-3">Structured Approach</h3>
                <p className="text-gray-700">
                  Follow a proven workflow that guides you from concept to completion, eliminating guesswork and uncertainty.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-2xl">
                <h3 className="text-xl font-bold text-black mb-3">Time Efficiency</h3>
                <p className="text-gray-700">
                  Save hours on research, documentation, and collaboration setup. Focus on what matters—building your project.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-2xl">
                <h3 className="text-xl font-bold text-black mb-3">Quality Assurance</h3>
                <p className="text-gray-700">
                  Built-in validation and quality checks ensure your project meets academic standards at every step.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-2xl">
                <h3 className="text-xl font-bold text-black mb-3">Seamless Collaboration</h3>
                <p className="text-gray-700">
                  Work together effortlessly with real-time tools designed for team projects. No more version conflicts or communication gaps.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-black mb-6">
              Ready to Start Your Project?
            </h2>
            <p className="text-lg text-gray-700 mb-8">
              Join the waitlist to experience this streamlined workflow and transform your final project experience.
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

