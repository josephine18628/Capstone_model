
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShowcaseStep, Idea } from './types';
import { Cursor } from './components/Cursor';

const IDEAS: Idea[] = [
  { id: '1', title: 'Local-First Collaborative Knowledge Graph App', score: 98 },
  { id: '2', title: 'Sparse Autoencoders for Large Language Model Interpretability', score: 95 },
  { id: '3', title: 'Mechanistic Interpretability of Emergent Reasoning in Latent Spaces', score: 99 },
];

const MAJORS = [
  "Computer Science",
  "Mechanical Engineering",
  "Bio-Medical Research",
  "Electrical Engineering",
  "Business Administration",
  "Economics"
];

const PREPARING_MESSAGES = [
  "Generating Product Requirements Document (PRD)...",
  "Assembling Design Documentation...",
  "Structuring Technical Architecture...",
  "Provisioning Collaborative Workspace...",
  "Syncing Research Nodes..."
];

const App: React.FC = () => {
  const [step, setStep] = useState<ShowcaseStep>(ShowcaseStep.ONBOARDING_MAJOR);
  const [isClicking, setIsClicking] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const [typedText, setTypedText] = useState("");
  const [progress, setProgress] = useState(0);
  const [activePrepMessage, setActivePrepMessage] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedMajor, setSelectedMajor] = useState<string | null>(null);

  // Refs for dynamic targeting
  const refs = {
    majorDropdownTrigger: useRef<HTMLButtonElement>(null),
    majorOptionCS: useRef<HTMLButtonElement>(null),
    soloBtn: useRef<HTMLButtonElement>(null),
    generateBtn: useRef<HTMLButtonElement>(null),
    lockIdeaBtn: useRef<HTMLButtonElement>(null),
    editorArea: useRef<HTMLDivElement>(null),
    auditBtn: useRef<HTMLButtonElement>(null),
    exportBtn: useRef<HTMLButtonElement>(null),
  };

  const getPos = (element: HTMLElement | null) => {
    if (!element) return { x: 0, y: 0 };
    const rect = element.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  };

  // Orchestrator
  useEffect(() => {
    let active = true;

    const run = async () => {
      if (!active) return;

      // Reset
      setStep(ShowcaseStep.ONBOARDING_MAJOR);
      setTypedText("");
      setProgress(0);
      setActivePrepMessage("");
      setIsDropdownOpen(false);
      setSelectedMajor(null);
      await new Promise(r => setTimeout(r, 1000));

      // 1a. Onboarding: Move to Major Dropdown
      setCursorPos(getPos(refs.majorDropdownTrigger.current));
      await new Promise(r => setTimeout(r, 800));
      setIsClicking(true);
      await new Promise(r => setTimeout(r, 150));
      setIsClicking(false);
      setIsDropdownOpen(true);
      await new Promise(r => setTimeout(r, 400));

      // 1b. Select CS Option
      setCursorPos(getPos(refs.majorOptionCS.current));
      await new Promise(r => setTimeout(r, 800));
      setIsClicking(true);
      await new Promise(r => setTimeout(r, 150));
      setIsClicking(false);
      setSelectedMajor("Computer Science");
      setIsDropdownOpen(false);
      await new Promise(r => setTimeout(r, 400));

      // 2. Select Solo
      setStep(ShowcaseStep.ONBOARDING_MODE);
      await new Promise(r => setTimeout(r, 400));
      setCursorPos(getPos(refs.soloBtn.current));
      await new Promise(r => setTimeout(r, 800));
      setIsClicking(true);
      await new Promise(r => setTimeout(r, 150));
      setIsClicking(false);
      setStep(ShowcaseStep.DISCOVERY_INPUT);
      await new Promise(r => setTimeout(r, 600));

      // 3. Discovery: Click Generate
      setCursorPos(getPos(refs.generateBtn.current));
      await new Promise(r => setTimeout(r, 800));
      setIsClicking(true);
      await new Promise(r => setTimeout(r, 150));
      setIsClicking(false);
      setStep(ShowcaseStep.DISCOVERY_LOADING);
      
      // Artificial Loading
      for (let i = 0; i <= 100; i += 5) {
        setProgress(i);
        await new Promise(r => setTimeout(r, 30));
      }
      setStep(ShowcaseStep.DISCOVERY_GALLERY);
      await new Promise(r => setTimeout(r, 800));

      // 4. Select Idea -> Preparing Workflow
      setCursorPos(getPos(refs.lockIdeaBtn.current));
      await new Promise(r => setTimeout(r, 800));
      setIsClicking(true);
      await new Promise(r => setTimeout(r, 150));
      setIsClicking(false);
      
      setStep(ShowcaseStep.PREPARING_WORKFLOW);
      for (const msg of PREPARING_MESSAGES) {
        setActivePrepMessage(msg);
        setProgress(0);
        for (let j = 0; j <= 100; j += 20) {
          setProgress(j);
          await new Promise(r => setTimeout(r, 150));
        }
      }
      
      setStep(ShowcaseStep.EXECUTION_EDITOR);
      await new Promise(r => setTimeout(r, 600));

      // 5. Execution: Typing LaTeX
      const phrase = `\\documentclass{article}
\\begin{document}
\\section{Introduction}
This research explores the intersection of \\textbf{blockchain} and academic integrity through decentralized protocols.

\\begin{equation}
  \\Psi(x, t) = \\oint_{\\partial \\Sigma} \\mathbf{E} \\cdot d\\mathbf{l}
\\end{equation}
\\end{document}`;

      for (let i = 0; i <= phrase.length; i++) {
        setTypedText(phrase.slice(0, i));
        await new Promise(r => setTimeout(r, 20));
      }
      await new Promise(r => setTimeout(r, 1000));

      // 6. Quality: Run Audit
      setStep(ShowcaseStep.QUALITY_AUDIT);
      await new Promise(r => setTimeout(r, 400));
      setCursorPos(getPos(refs.auditBtn.current));
      await new Promise(r => setTimeout(r, 800));
      setIsClicking(true);
      await new Promise(r => setTimeout(r, 150));
      setIsClicking(false);
      
      // Audit Progress
      for (let i = 0; i <= 100; i += 10) {
        setProgress(i);
        await new Promise(r => setTimeout(r, 50));
      }
      await new Promise(r => setTimeout(r, 1000));

      // 7. Export
      setStep(ShowcaseStep.EXPORT_READY);
      await new Promise(r => setTimeout(r, 400));
      setCursorPos(getPos(refs.exportBtn.current));
      await new Promise(r => setTimeout(r, 800));
      setIsClicking(true);
      await new Promise(r => setTimeout(r, 150));
      setIsClicking(false);

      // Loop
      await new Promise(r => setTimeout(r, 3000));
      run();
    };

    run();
    return () => { active = false; };
  }, []);

  return (
    <div className="min-h-screen bg-[#F0F0F0] text-black flex items-center justify-center p-6 overflow-hidden">
      <Cursor x={cursorPos.x} y={cursorPos.y} isClicking={isClicking} />

      <div className="w-full max-w-4xl h-[600px] relative">
        <motion.div 
          className="w-full h-full bg-white border-[4px] border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col overflow-hidden"
          layout
        >
          {/* Header */}
          <div className="h-16 border-b-[4px] border-black flex items-center justify-between px-6 bg-black text-white">
            <div className="flex items-center gap-4">
              <div className="w-4 h-4 bg-white rounded-full animate-pulse" />
              <span className="font-black tracking-widest text-sm uppercase">Kowari</span>
            </div>
            <div className="font-mono text-[10px] opacity-60">SESSION_ID: 882-AFX</div>
          </div>

          <div className="flex-1 flex flex-col p-8 relative">
            <AnimatePresence mode="wait">
              {/* STAGE 1: ONBOARDING */}
              {(step === ShowcaseStep.ONBOARDING_MAJOR || step === ShowcaseStep.ONBOARDING_MODE) && (
                <motion.div 
                  key="onboarding"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="space-y-2">
                    <h2 className="text-5xl font-black uppercase italic tracking-tighter text-black">Setup Profile</h2>
                    <p className="font-bold text-gray-500">Configure your academic environment.</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-4 relative">
                      <label className="block text-[10px] font-black uppercase text-gray-400 tracking-wider">Step 01 / Select Major</label>
                      <button 
                        ref={refs.majorDropdownTrigger}
                        className={`w-full py-4 px-4 border-[3px] border-black font-black uppercase text-sm flex justify-between items-center transition-all ${selectedMajor ? 'bg-black text-white' : 'bg-white text-black shadow-[4px_4px_0px_0px_black]'}`}
                      >
                        {selectedMajor || "Select Major..."}
                        <span className="text-[10px] transform transition-transform duration-200" style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
                      </button>

                      <AnimatePresence>
                        {isDropdownOpen && (
                          <motion.div 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute top-full left-0 w-full bg-white border-[3px] border-black mt-2 z-10 shadow-[8px_8px_0px_0px_black] overflow-y-auto max-h-[220px]"
                          >
                            {MAJORS.map((major, i) => (
                              <button
                                key={major}
                                ref={major === "Computer Science" ? refs.majorOptionCS : null}
                                className="w-full text-left p-4 font-black uppercase text-xs border-b-[2px] border-black last:border-b-0 hover:bg-black hover:text-white transition-colors"
                              >
                                {major}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    
                    <div className="space-y-4 transition-opacity duration-500" style={{ opacity: step === ShowcaseStep.ONBOARDING_MODE ? 1 : 0.3 }}>
                      <label className="block text-[10px] font-black uppercase text-gray-400 tracking-wider">Step 02 / Mode</label>
                      <button 
                        ref={refs.soloBtn}
                        className={`w-full py-4 border-[3px] border-black font-black uppercase text-sm transition-all ${step === ShowcaseStep.ONBOARDING_MODE ? 'bg-white text-black shadow-[4px_4px_0px_0px_black]' : 'bg-black text-white'}`}
                      >
                        Solo Researcher
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STAGE 2: DISCOVERY */}
              {(step === ShowcaseStep.DISCOVERY_INPUT || step === ShowcaseStep.DISCOVERY_LOADING || step === ShowcaseStep.DISCOVERY_GALLERY) && (
                <motion.div 
                  key="discovery"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="flex justify-between items-end border-b-[3px] border-black pb-4">
                    <div>
                      <h2 className="text-4xl font-black uppercase tracking-tighter text-black">Idea Lab</h2>
                      <p className="font-bold text-gray-500 italic">Discovery Engine Active</p>
                    </div>
                    {step === ShowcaseStep.DISCOVERY_INPUT && (
                      <button 
                        ref={refs.generateBtn}
                        className="px-8 py-3 bg-black text-white font-black uppercase text-sm hover:scale-105 transition-transform shadow-[6px_6px_0px_0px_#FFD600]"
                      >
                        Generate Ideas
                      </button>
                    )}
                  </div>

                  {step === ShowcaseStep.DISCOVERY_LOADING && (
                    <div className="h-48 border-[3px] border-black flex flex-col items-center justify-center space-y-4 bg-gray-50">
                      <span className="font-mono text-xs font-black uppercase text-black">Analyzing Academic Trends...</span>
                      <div className="w-64 h-4 border-[3px] border-black p-0.5 bg-white">
                        <motion.div 
                          className="h-full bg-black"
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {step === ShowcaseStep.DISCOVERY_GALLERY && (
                    <div className="space-y-3">
                      {IDEAS.map((idea, idx) => (
                        <motion.div 
                          key={idea.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className={`p-4 border-[3px] border-black flex justify-between items-center ${idx === 0 ? 'bg-white text-black shadow-[6px_6px_0px_0px_black]' : 'bg-gray-100 text-gray-400 opacity-60'}`}
                        >
                          <div className="flex gap-4 items-center">
                            <span className="font-mono text-xs font-black">TOP {idx+1}</span>
                            <span className="font-black text-sm uppercase">{idea.title}</span>
                          </div>
                          {idx === 0 && (
                            <button ref={refs.lockIdeaBtn} className="px-3 py-1 bg-black text-white text-[10px] font-black uppercase">Lock In</button>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* STAGE: PREPARING WORKFLOW */}
              {step === ShowcaseStep.PREPARING_WORKFLOW && (
                <motion.div 
                  key="preparing"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="flex flex-col items-center justify-center h-full space-y-6"
                >
                  <div className="w-16 h-16 border-[4px] border-black border-t-transparent rounded-full animate-spin" />
                  <div className="text-center space-y-4 max-w-md">
                    <h3 className="text-2xl font-black uppercase tracking-tighter">Initializing Project Assets</h3>
                    <AnimatePresence mode="wait">
                      <motion.p 
                        key={activePrepMessage}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="font-mono text-xs bg-black text-white px-4 py-2 uppercase tracking-widest"
                      >
                        {activePrepMessage}
                      </motion.p>
                    </AnimatePresence>
                    <div className="w-full h-2 border-[2px] border-black p-0.5 mt-4">
                      <motion.div 
                        className="h-full bg-black"
                        animate={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STAGE 3: EXECUTION */}
              {step === ShowcaseStep.EXECUTION_EDITOR && (
                <motion.div 
                  key="editor"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col h-full gap-4"
                >
                  <div className="flex justify-between border-b-[3px] border-black pb-4">
                    <span className="font-black text-xs uppercase tracking-widest text-black">Shared Workspace / Draft_01.tex</span>
                    <div className="flex gap-2">
                      <div className="w-3 h-3 bg-black rounded-full" />
                      <div className="w-3 h-3 bg-gray-300 rounded-full" />
                    </div>
                  </div>
                  <div className="flex-1 p-6 border-[3px] border-black bg-white font-mono text-sm leading-relaxed text-black relative overflow-hidden whitespace-pre-wrap">
                    {typedText}
                    <motion.span 
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                      className="inline-block w-2 h-4 bg-black ml-1 align-middle"
                    />
                    
                    {typedText.length > 50 && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute bottom-6 right-6 bg-black text-white p-3 border-[2px] border-white shadow-[4px_4px_0px_0px_black] text-[10px] font-black uppercase flex items-center gap-2"
                      >
                        <span className="w-2 h-2 bg-green-400 rounded-full" />
                        AI Agent: Refining Tone...
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* STAGE 4: QUALITY */}
              {step === ShowcaseStep.QUALITY_AUDIT && (
                <motion.div 
                  key="audit"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="space-y-8"
                >
                  <div className="text-center space-y-2">
                    <h2 className="text-4xl font-black uppercase tracking-tighter text-black">Quality Control</h2>
                    <p className="font-bold text-gray-500 uppercase text-[10px] tracking-widest">Institutional Standard Verification</p>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-6 border-[3px] border-black space-y-4 bg-white">
                      <div className="flex justify-between font-black text-[10px] uppercase text-black">
                        <span>Citation Audit</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 border-[2px] border-black overflow-hidden">
                        <motion.div className="h-full bg-black" animate={{ width: `${progress}%` }} />
                      </div>
                      <button 
                        ref={refs.auditBtn}
                        className="w-full py-2 bg-white text-black border-[3px] border-black font-black uppercase text-xs shadow-[4px_4px_0px_0px_black] active:translate-x-1 active:translate-y-1 active:shadow-none"
                      >
                        Run Analysis
                      </button>
                    </div>

                    <div className="p-6 bg-black text-white space-y-4 shadow-[4px_4px_0px_0px_black]">
                      <div className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Institutional Compliance</div>
                      <ul className="text-[10px] font-black space-y-2 uppercase">
                        <li className="flex items-center gap-2 text-white"><span className="text-green-400">✓</span> Thesis Verified</li>
                        <li className="flex items-center gap-2 text-white"><span className="text-green-400">✓</span> Ethics Approval</li>
                        <li className="flex items-center gap-2 text-white"><span className={progress === 100 ? 'text-green-400' : 'text-gray-400'}>-</span> Uniqueness Check</li>
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STAGE 5: EXPORT (REFINED TO 3 CARDS) */}
              {step === ShowcaseStep.EXPORT_READY && (
                <motion.div 
                  key="export"
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="flex flex-col items-center justify-center h-full space-y-8"
                >
                  <div className="grid grid-cols-3 gap-8 w-full px-12">
                    {/* Card 1: Zipped Codebase */}
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="aspect-[3/4] border-[3px] border-black bg-white flex flex-col shadow-[6px_6px_0px_0px_black] p-2 relative"
                    >
                      <div className="flex-1 bg-gray-50 border-[2px] border-black border-dashed flex items-center justify-center flex-col gap-1">
                        <div className="font-black text-2xl">ZIP</div>
                        <div className="font-mono text-[8px] text-center px-1 uppercase tracking-tighter">Codebase_Master</div>
                      </div>
                      <div className="h-6 bg-black w-full flex items-center justify-center">
                        <span className="text-[8px] text-white font-black uppercase">SRC_BUNDLE</span>
                      </div>
                    </motion.div>

                    {/* Card 2: Documentations (PDFs) */}
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="aspect-[3/4] border-[3px] border-black bg-white flex flex-col shadow-[6px_6px_0px_0px_black] p-2"
                    >
                      <div className="flex-1 bg-gray-50 border-[2px] border-black border-dashed flex items-center justify-center flex-col gap-1 text-black">
                        <div className="font-black text-2xl">PDF</div>
                        <div className="font-mono text-[8px] text-center px-1 uppercase tracking-tighter">Technical Specs</div>
                      </div>
                      <div className="h-6 bg-black w-full flex items-center justify-center">
                        <span className="text-[8px] text-white font-black uppercase">DOCUMENTATIONS</span>
                      </div>
                    </motion.div>

                    {/* Card 3: SCH/CAD */}
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="aspect-[3/4] border-[3px] border-black bg-white flex flex-col shadow-[6px_6px_0px_0px_black] p-2"
                    >
                      <div className="flex-1 bg-gray-50 border-[2px] border-black border-dashed flex items-center justify-center flex-col gap-1">
                        <div className="font-black text-xl leading-none text-center">SCH<br/>CAD</div>
                        <div className="font-mono text-[8px] text-center px-1 uppercase tracking-tighter">Manufacturing Files</div>
                      </div>
                      <div className="h-6 bg-black w-full flex items-center justify-center">
                        <span className="text-[8px] text-white font-black uppercase">DESIGN_DATA</span>
                      </div>
                    </motion.div>
                  </div>

                  <div className="text-center space-y-2">
                    <h2 className="text-3xl font-black uppercase italic text-black">Project Bundle Finalized</h2>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                      Full Source Code • Technical Documentation • SCH/CAD Design Assets
                    </p>
                  </div>
                  <button 
                    ref={refs.exportBtn}
                    className="px-12 py-5 bg-black text-white font-black uppercase text-lg shadow-[10px_10px_0px_0px_#00FF85] hover:scale-105 transition-transform"
                  >
                    Download Master Bundle
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer Bar */}
          <div className="h-10 border-t-[3px] border-black bg-gray-100 flex items-center px-4 overflow-hidden">
            <div className="flex gap-4 font-mono text-[9px] font-black uppercase whitespace-nowrap animate-marquee text-black">
              <span>System Status: Optimal</span>
              <span>•</span>
              <span>Research Agent Connected</span>
              <span>•</span>
              <span>Institutional API Linked</span>
              <span>•</span>
              <span>Vector Database Synchronized</span>
            </div>
          </div>
        </motion.div>

        {/* Console Log Sub-overlay */}
        <div className="absolute -bottom-24 -right-12 w-64 bg-black text-green-500 p-4 font-mono text-[8px] border-[3px] border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,0.1)] pointer-events-none">
          <div className="flex gap-1 mb-2">
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
            <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
          </div>
          <div>> KOWARI_CORE INIT... [OK]</div>
          <div>> TAVILY_API SCANNING... [OK]</div>
          <div>> ANALYZING 4.2M CITATIONS...</div>
          <div>> DETECTING RESEARCH GAPS...</div>
          <div className="mt-2 text-white">> STATUS: {ShowcaseStep[step]}</div>
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default App;
