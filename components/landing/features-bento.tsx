"use client";

import { Wand2, Rocket, BarChart3, Target } from "lucide-react";
import { cn } from "@/lib/utils";

const features = [
    {
        title: "Instant Idea Generation",
        description: "Transform a simple keyword into a comprehensive project plan instantly.",
        icon: Wand2,
        className: "md:col-span-2",
        graphic: (
            <div className="absolute right-0 bottom-0 w-1/2 h-full bg-gradient-to-l from-white/5 to-transparent flex items-end justify-end p-4">
                <div className="w-full h-32 bg-zinc-900/80 border border-white/10 rounded-tl-xl p-4 space-y-2">
                    <div className="h-2 w-1/3 bg-white/20 rounded" />
                    <div className="h-2 w-full bg-white/10 rounded" />
                    <div className="h-2 w-full bg-white/10 rounded" />
                </div>
            </div>
        )
    },
    {
        title: "Market Validation",
        description: "Get real-time data on market saturation and competitor analysis.",
        icon: BarChart3,
        className: "md:col-span-1",
        graphic: (
            <div className="absolute inset-0 flex items-center justify-center opacity-30">
                <div className="flex items-end gap-1 h-20">
                    <div className="w-3 h-10 bg-white rounded-t-sm" />
                    <div className="w-3 h-16 bg-white rounded-t-sm" />
                    <div className="w-3 h-12 bg-white rounded-t-sm" />
                    <div className="w-3 h-20 bg-white rounded-t-sm" />
                </div>
            </div>
        )
    },
    {
        title: "Strategic Roadmap",
        description: "Auto-generate a step-by-step execution roadmap for your MVP.",
        icon: Target,
        className: "md:col-span-1",
        graphic: null
    },
    {
        title: "Launch Assistant",
        description: "Get marketing copy, social posts, and launch strategies tailored to your product.",
        icon: Rocket,
        className: "md:col-span-2",
        graphic: (
            <div className="absolute right-4 bottom-4 w-20 h-20 bg-white rounded-full blur-[40px] opacity-20" />
        )
    },
];

export function FeaturesBento() {
    return (
        <section id="features" className="py-24 bg-black relative">
            <div className="container mx-auto px-4 md:px-6">
                <div className="mb-16 text-center max-w-2xl mx-auto">
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
                        Everything you need to <br />
                        <span className="text-zinc-400">build the next big thing.</span>
                    </h2>
                    <p className="text-zinc-500">
                        Kowari provides a suite of powerful tools designed to take you from specific idea to executed reality in record time.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {features.map((feature, i) => (
                        <div
                            key={i}
                            className={cn(
                                "group relative overflow-hidden rounded-3xl bg-zinc-900/40 border border-white/5 hover:border-white/10 transition-all duration-500 hover:bg-zinc-900/60",
                                feature.className
                            )}
                        >
                            <div className="relative z-10 p-8 h-full flex flex-col">
                                <div className="mb-4 inline-flex items-center justify-center size-12 rounded-xl bg-white/5 border border-white/10 text-white group-hover:bg-white group-hover:text-black transition-colors duration-300">
                                    <feature.icon className="w-6 h-6" />
                                </div>

                                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                                <p className="text-zinc-400 text-sm leading-relaxed max-w-[90%]">
                                    {feature.description}
                                </p>
                            </div>

                            {/* Graphic/Background Elements */}
                            {feature.graphic}

                            {/* Shine Effect */}
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
