"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <nav
            className={cn(
                "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
                isScrolled
                    ? "bg-black/50 backdrop-blur-xl border-b border-white/10 py-4"
                    : "bg-transparent py-6"
            )}
        >
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="size-8 rounded-lg bg-gradient-to-br from-white to-zinc-500 flex items-center justify-center">
                            <div className="size-4 bg-black rounded-sm group-hover:scale-95 transition-transform duration-300" />
                        </div>
                        <span className="text-2xl font-bold text-white tracking-tight">Kora<span className="text-zinc-400">wi</span></span>
                    </Link>

                    <div className="hidden md:flex items-center gap-8">
                        <Link href="#features" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
                            Features
                        </Link>
                        <Link href="#how-it-works" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
                            How it Works
                        </Link>
                        <Link href="#testimonials" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
                            Testimonials
                        </Link>
                    </div>

                    <div className="hidden md:flex items-center gap-4">
                        <Link
                            href="/login"
                            className="text-sm font-medium text-white hover:text-zinc-300 transition-colors"
                        >
                            Sign In
                        </Link>
                        <a
                            href="https://tally.so/r/ODl9EY"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group relative px-5 py-2.5 rounded-full bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.5)] flex items-center gap-2"
                        >
                            Join the Waitlist
                            <ArrowRight className="w-4 h-4 text-black group-hover:translate-x-1 transition-transform" />
                        </a>
                    </div>

                    <button
                        className="md:hidden p-2 text-white"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="absolute top-full left-0 right-0 bg-black/95 backdrop-blur-xl border-b border-white/10 p-4 md:hidden flex flex-col gap-4 animate-in slide-in-from-top-5">
                    <Link href="#features" className="text-lg font-medium text-zinc-400 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
                        Features
                    </Link>
                    <Link href="#how-it-works" className="text-lg font-medium text-zinc-400 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
                        How it Works
                    </Link>
                    <Link href="#testimonials" className="text-lg font-medium text-zinc-400 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
                        Testimonials
                    </Link>
                    <hr className="border-white/10" />
                    <Link href="/login" className="text-lg font-medium text-white" onClick={() => setIsMobileMenuOpen(false)}>
                        Sign In
                    </Link>
                    <Link href="/register" className="text-lg font-medium text-black bg-white p-3 rounded-lg text-center" onClick={() => setIsMobileMenuOpen(false)}>
                        Get Started
                    </Link>
                </div>
            )}
        </nav>
    );
}
