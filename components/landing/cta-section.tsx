"use client";

import { ArrowRight } from "lucide-react";

export function CallToAction() {
    return (
        <section className="py-32 bg-black relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="container relative mx-auto px-4 md:px-6 text-center z-10">
                <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
                    Ready to build the future?
                </h2>
                <p className="text-xl text-zinc-400 mb-10 max-w-2xl mx-auto">
                    Join thousands of visionaries using Kowari to turn ideas into reality.
                    Start for free, upgrade as you grow.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <a
                        href="https://tally.so/r/ODl9EY"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-14 px-8 rounded-full bg-white text-black font-bold text-lg flex items-center gap-2 hover:bg-zinc-200 transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.3)]"
                    >
                        Join the Waitlist <ArrowRight className="w-5 h-5" />
                    </a>
                </div>
            </div>
        </section>
    );
}
