"use client";

export function Testimonials() {
    return (
        <section id="testimonials" className="py-24 bg-black border-t border-white/5">
            <div className="container mx-auto px-4 md:px-6">
                <h2 className="text-3xl md:text-5xl font-bold text-white text-center mb-16">
                    Loved by Builders
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        {
                            quote: "Kowari helped me validate my SaaS idea in 10 minutes. I saved months of work.",
                            author: "Alex Chen",
                            role: "Founder, TechFlow"
                        },
                        {
                            quote: "The strategic roadmap feature is a game changer. It's like having a co-founder.",
                            author: "Sarah Jones",
                            role: "Product Manager"
                        },
                        {
                            quote: "Unbelievable depth of analysis. The competitor insights were spot on.",
                            author: "Marcus Davis",
                            role: "Indie Hacker"
                        }
                    ].map((t, i) => (
                        <div key={i} className="p-8 rounded-2xl bg-zinc-900/30 border border-white/5 hover:border-white/10 transition-colors">
                            <div className="flex gap-1 mb-4">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <svg key={star} className="w-4 h-4 text-white fill-current" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                ))}
                            </div>
                            <p className="text-lg text-zinc-300 italic mb-6">"{t.quote}"</p>
                            <div>
                                <div className="font-semibold text-white">{t.author}</div>
                                <div className="text-sm text-zinc-500">{t.role}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
