"use client";

import { useState } from "react";

export default function WhyPage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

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
              Why Kowari?
            </h1>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              Capstone projects shouldn't be a source of stress. Discover how Kowari addresses the real challenges students face and transforms the capstone experience.
            </p>
          </div>
        </div>
      </section>

      {/* Challenges Section */}
      <section className="py-12 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-black mb-12 text-center">
              The Challenges Students Face
            </h2>
            
            <div className="space-y-8">
              <div className="bg-white p-8 rounded-2xl shadow-sm">
                <h3 className="text-2xl font-bold text-black mb-4">Finding Original Ideas</h3>
                <p className="text-gray-700 leading-relaxed">
                  One of the biggest hurdles students encounter is discovering capstone ideas that are both original and feasible. Many students spend weeks or even months struggling to come up with a project concept that aligns with their major, interests, and academic requirements. Without access to historical data or validation tools, students often choose ideas that have been done countless times before or select projects that are too ambitious or not viable.
                </p>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-sm">
                <h3 className="text-2xl font-bold text-black mb-4">Lack of Validation and Guidance</h3>
                <p className="text-gray-700 leading-relaxed">
                  Students frequently lack access to comprehensive historical capstone data that could help them validate their ideas. They have no way to know if their project concept has been attempted before, whether it's feasible given their timeline and resources, or if it meets the quality standards expected by their institution. This uncertainty leads to anxiety and often results in last-minute project changes or subpar outcomes.
                </p>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-sm">
                <h3 className="text-2xl font-bold text-black mb-4">Collaboration Difficulties</h3>
                <p className="text-gray-700 leading-relaxed">
                  For team-based capstone projects, coordinating with teammates becomes a significant challenge. Students struggle with version control, real-time collaboration, and maintaining consistency across different parts of the project. Without proper tools, team members often work in isolation, leading to miscommunication, duplicated efforts, and fragmented final deliverables.
                </p>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-sm">
                <h3 className="text-2xl font-bold text-black mb-4">Research and Documentation Overwhelm</h3>
                <p className="text-gray-700 leading-relaxed">
                  The research phase of capstone projects can be overwhelming. Students spend countless hours searching for relevant academic papers, market data, and technical resources. Managing citations, ensuring proper formatting, and organizing research materials becomes a time-consuming task that takes away from actual project development. Many students struggle with academic writing standards and citation requirements.
                </p>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-sm">
                <h3 className="text-2xl font-bold text-black mb-4">Inconsistent Quality Standards</h3>
                <p className="text-gray-700 leading-relaxed">
                  Without clear guidance on project requirements and documentation standards, students often produce work that varies significantly in quality. Some projects lack proper structure, others miss critical components, and many fail to meet the originality and academic rigor expected by evaluators. This inconsistency affects not only individual student outcomes but also the overall reputation of capstone programs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solutions Section */}
      <section className="py-12 lg:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-black mb-12 text-center">
              How Kowari Solves These Problems
            </h2>
            
            <div className="space-y-8">
              <div className="bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-4">Intelligent Idea Generation</h3>
                <p className="text-gray-700 leading-relaxed">
                  Kowari uses advanced technology to generate validated capstone ideas tailored to each student's major and preferences. The platform cross-references historical capstone data and current market trends to ensure ideas are both original and feasible. Students receive multiple validated options with detailed explanations, saving weeks of brainstorming and research.
                </p>
              </div>

              <div className="bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-4">Comprehensive Validation System</h3>
                <p className="text-gray-700 leading-relaxed">
                  Every idea generated by Kowari goes through a rigorous validation process. The platform checks originality, feasibility, resource requirements, and alignment with academic standards. Students can see validation scores and understand why certain ideas are recommended, giving them confidence in their project selection.
                </p>
              </div>

              <div className="bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-4">Seamless Team Collaboration</h3>
                <p className="text-gray-700 leading-relaxed">
                  Kowari provides a unified workspace where team members can collaborate in real-time. Shared documents, task management, and communication tools are all integrated, eliminating the need for multiple platforms. Team members can work together seamlessly, with changes synchronized automatically and version control handled transparently.
                </p>
              </div>

              <div className="bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-4">Automated Research and Documentation</h3>
                <p className="text-gray-700 leading-relaxed">
                  The platform automates much of the research process, gathering relevant academic papers, market data, and technical resources from multiple sources. Citation management is handled automatically, ensuring proper formatting and academic compliance. Students can focus on developing their projects rather than spending hours on research and documentation tasks.
                </p>
              </div>

              <div className="bg-gray-100 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold text-black mb-4">Quality Assurance and Guidance</h3>
                <p className="text-gray-700 leading-relaxed">
                  Kowari ensures consistent quality by providing structured templates, academic writing support, and progress tracking. The platform guides students through each phase of their capstone project, from initial idea selection to final documentation. This structured approach helps students produce work that meets high academic standards while reducing stress and uncertainty.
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
              Ready to Transform Your Capstone Experience?
            </h2>
            <p className="text-lg text-gray-700 mb-8">
              Join students who are already using Kowari to create exceptional capstone projects with confidence and clarity.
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

