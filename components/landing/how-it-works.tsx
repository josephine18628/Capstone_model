"use client";

import { CheckCircle2 } from "lucide-react";

export function HowItWorks() {
    const steps = [
        {
            step: "01",
            title: "Input your idea",
            description: "Describe your concept in a few words. Our AI understands context and market gaps."
        },
        {
            step: "02",
            title: "AI Analysis",
            description: "Deep learning models analyze competitors, trends, and potential challenges."
        },
        {
            step: "03",
            title: "Actionable Plan",
            description: "Receive a comprehensive report with MVPs features, roadmap, and marketing copy."
        }
    ];

    return (
        <section id="how-it-works" className="py-24 bg-black relative border-t border-white/5">
            <div className="container mx-auto px-4 md:px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">How Kowari Works</h2>
                    <p className="text-zinc-500 max-w-2xl mx-auto">
                        From chaos to clarity in three simple steps.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                    {/* Connecting Line (Desktop) */}
                    <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-[1px] bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />

                    {steps.map((step, i) => (
                        <div key={i} className="relative flex flex-col items-center text-center group">
                            <div className="w-24 h-24 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center mb-6 z-10 transition-transform duration-500 group-hover:scale-110 group-hover:bg-zinc-800">
                                <span className="text-3xl font-bold text-white/20 group-hover:text-white transition-colors">{step.step}</span>
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-3">{step.title}</h3>
                            <p className="text-zinc-500 text-sm leading-relaxed max-w-xs">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
