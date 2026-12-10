"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle, PlayCircle, Sparkles } from "lucide-react";
import Image from "next/image";

export function HeroSection() {
    return (
        <section className="relative min-h-screen flex flex-col justify-center overflow-hidden pt-20">
            {/* Background Elements */}
            <div className="absolute inset-0 bg-black">
                {/* Animated Gradient Orbs */}
                <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-white/5 rounded-full blur-[100px] animate-pulse-slow" />
                <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-zinc-800/20 rounded-full blur-[100px] animate-pulse-slow delay-1000" />

                {/* Grid Pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
            </div>

            <div className="container relative mx-auto px-4 md:px-6 z-10 flex flex-col items-center text-center">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-8 animate-fade-in-up">
                    <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-xs font-medium text-zinc-300 tracking-wide uppercase">AI-Powered Excellence</span>
                </div>

                {/* Headline */}
                <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-white mb-6 animate-fade-in-up delay-100 max-w-5xl">
                    Create <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-400 to-zinc-600">Extraordinary</span>
                    <br />
                    Ideas with AI.
                </h1>

                {/* Subheadline */}
                <p className="text-lg md:text-xl text-zinc-400 mb-10 max-w-2xl animate-fade-in-up delay-200">
                    Kowari is the all-in-one platform to generate, validate, and refine your next big idea.
                    Powered by advanced AI models to help you succeed faster.
                </p>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row items-center gap-4 mb-20 animate-fade-in-up delay-300">
                    <Link
                        href="/register"
                        className="h-12 px-8 rounded-full bg-white text-black font-semibold flex items-center gap-2 hover:bg-zinc-200 transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                    >
                        Start Analyzing <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                        href="/demo"
                        className="h-12 px-8 rounded-full border border-white/20 text-white font-medium flex items-center gap-2 hover:bg-white/10 transition-all hover:scale-105 active:scale-95 backdrop-blur-sm"
                    >
                        <PlayCircle className="w-4 h-4" /> Watch Demo
                    </Link>
                </div>

                {/* Floating UI Card Mockup */}
                <div className="relative w-full max-w-5xl mx-auto animate-fade-in-up delay-500">
                    <div className="relative aspect-[16/9] bg-zinc-900/50 rounded-xl border border-white/10 overflow-hidden shadow-2xl backdrop-blur-sm group">
                        {/* Header of the mock app */}
                        <div className="h-12 border-b border-white/10 flex items-center px-4 gap-2 bg-white/5">
                            <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
                            <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
                            <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
                        </div>
                        {/* Content of the mock app */}
                        <div className="p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center justify-center h-full">
                            {/* Placeholder for content - simulating the app interface */}
                            <div className="flex-1 space-y-4 max-w-md">
                                <div className="h-8 w-3/4 bg-white/10 rounded animate-pulse" />
                                <div className="h-4 w-full bg-white/5 rounded animate-pulse delay-75" />
                                <div className="h-4 w-5/6 bg-white/5 rounded animate-pulse delay-100" />
                                <div className="h-32 w-full bg-white/5 rounded-lg border border-white/5 mt-4 p-4">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="size-8 rounded-full bg-zinc-800" />
                                        <div className="h-4 w-24 bg-zinc-800 rounded" />
                                    </div>
                                    <div className="space-y-2">
                                        <div className="h-2 w-full bg-zinc-800 rounded" />
                                        <div className="h-2 w-full bg-zinc-800 rounded" />
                                        <div className="h-2 w-2/3 bg-zinc-800 rounded" />
                                    </div>
                                </div>
                            </div>
                            {/* Right side floating elements */}
                            <div className="flex-1 relative h-full w-full flex items-center justify-center">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-48 bg-gradient-to-tr from-white/20 to-transparent rounded-full blur-3xl" />
                                <div className="relative z-10 bg-black/80 border border-white/10 p-6 rounded-2xl shadow-xl transform rotate-3 hover:rotate-0 transition-transform duration-500">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Sparkles className="w-5 h-5 text-white" />
                                        <span className="text-white font-semibold">AI Insight</span>
                                    </div>
                                    <p className="text-zinc-400 text-sm">
                                        "This project has a 94% chance of market success based on current trends."
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Overlay Gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60 pointer-events-none" />
                    </div>

                    {/* Glow under the card */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-white/20 to-zinc-500/20 rounded-xl blur-xl -z-10 opacity-50" />
                </div>

                {/* Trusted By using landing1/landing4 style */}
                <div className="mt-20 pt-10 border-t border-white/5 w-full">
                    <p className="text-zinc-500 text-sm mb-6 uppercase tracking-widest font-medium">Trusted by innovative teams</p>
                    <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                        {/* Simple text logos for now */}
                        {['Acme Corp', 'GlobalTech', 'Nebula', 'Velocity', 'Trio'].map((name) => (
                            <span key={name} className="text-xl font-bold text-white/40 hover:text-white transition-colors cursor-default">{name}</span>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
