import { Layout, LinkIcon, Zap } from "../Icons";

export function Features() {
    return (
        <section id="features" className="py-24 bg-zinc-900/30 border-y border-white/5">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Tethered?</h2>
                    <p className="text-zinc-400 max-w-2xl mx-auto">
                        We combine the visual flexibility of a whiteboard with the reliability of a live dashboard.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {[
                        {
                            icon: <Layout className="w-6 h-6 text-blue-400" />,
                            title: "Dynamic Dashboards",
                            description: "Connect live sales, finance, or ops data directly onto a shared board for instant visibility."
                        },
                        {
                            icon: <LinkIcon className="w-6 h-6 text-purple-400" />,
                            title: "Embed Anything",
                            description: "Truly source-agnostic. From APIs to docs to dashboards, if it has an endpoint, you can embed it."
                        },
                        {
                            icon: <Zap className="w-6 h-6 text-yellow-400" />,
                            title: "Always Live",
                            description: "No more static screenshots. Every piece of content stays live and linked to its source."
                        }
                    ].map((feature, i) => (
                        <div key={i} className="p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors">
                            <div className="mb-6 p-3 bg-white/5 rounded-xl w-fit">
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                            <p className="text-zinc-400 leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
