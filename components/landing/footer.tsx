"use client";

import Link from "next/link";

export function Footer() {
    return (
        <footer className="bg-black border-t border-white/10 pt-16 pb-8">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
                    <div className="md:col-span-2">
                        <Link href="/" className="inline-block mb-6">
                            <span className="text-2xl font-bold text-white tracking-tight">Kora<span className="text-zinc-400">wi</span></span>
                        </Link>
                        <p className="text-zinc-500 max-w-sm mb-6">
                            The AI-powered platform for entrepreneurs to validate, build, and launch their ideas with confidence.
                        </p>
                        <div className="flex gap-4">
                            {/* Social placeholders */}
                            {['Twitter', 'GitHub', 'LinkedIn'].map(social => (
                                <div key={social} className="size-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-400 hover:bg-white hover:text-black transition-colors cursor-pointer">
                                    <span className="sr-only">{social}</span>
                                    <div className="size-4 bg-current rounded-sm" />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h4 className="text-white font-semibold mb-6">Product</h4>
                        <ul className="space-y-4">
                            {['Features', 'Pricing', 'Roadmap', 'Changelog'].map((item) => (
                                <li key={item}>
                                    <Link href="#" className="text-zinc-500 hover:text-white transition-colors text-sm">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-white font-semibold mb-6">Company</h4>
                        <ul className="space-y-4">
                            {['About', 'Blog', 'Careers', 'Contact'].map((item) => (
                                <li key={item}>
                                    <Link href="#" className="text-zinc-500 hover:text-white transition-colors text-sm">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-zinc-600 text-sm">
                        © 2024 Kowari Inc. All rights reserved.
                    </p>
                    <div className="flex gap-8">
                        <Link href="#" className="text-zinc-600 hover:text-zinc-400 text-sm">Privacy Policy</Link>
                        <Link href="#" className="text-zinc-600 hover:text-zinc-400 text-sm">Terms of Service</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
