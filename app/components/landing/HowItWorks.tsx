import { Zap } from "../Icons";

export function HowItWorks() {
    return (
        <section id="how-it-works" className="py-24 bg-white/5">
            <div className="container mx-auto px-6">
                <div className="grid md:grid-cols-2 gap-16 items-center">
                    <div>
                        <h2 className="text-3xl md:text-4xl font-bold mb-6">
                            Your collaborative workspace, <br />
                            <span className="text-blue-500">always in sync with reality.</span>
                        </h2>
                        <div className="space-y-8">
                            {[
                                {
                                    step: "01",
                                    title: "Create a Canvas",
                                    desc: "Start with a blank infinite canvas or choose from our templates."
                                },
                                {
                                    step: "02",
                                    title: "Connect Data",
                                    desc: "Use the sidebar to connect spreadsheets, Jira tickets, or custom APIs."
                                },
                                {
                                    step: "03",
                                    title: "Visualize & Collaborate",
                                    desc: "Turn numbers into live graphs and brainstorm with your team in real-time."
                                }
                            ].map((item, i) => (
                                <div key={i} className="flex gap-6">
                                    <span className="text-xl font-mono text-blue-500/50 font-bold">{item.step}</span>
                                    <div>
                                        <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                                        <p className="text-zinc-400">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="relative">
                        <div className="absolute inset-0 bg-blue-500/20 blur-[100px] rounded-full" />
                        <div className="relative bg-black border border-white/10 rounded-2xl p-6 shadow-2xl aspect-square flex items-center justify-center">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                                    <Zap className="w-8 h-8 text-blue-500" />
                                </div>
                                <p className="text-zinc-500 font-mono text-sm">API Response</p>
                                <div className="mt-4 p-4 bg-zinc-900 rounded-lg text-left font-mono text-xs text-zinc-400 w-64">
                                    <div className="text-green-400">{"{"}</div>
                                    <div className="pl-4">
                                        <span className="text-blue-400">"status"</span>: <span className="text-yellow-400">"live"</span>,
                                    </div>
                                    <div className="pl-4">
                                        <span className="text-blue-400">"users"</span>: <span className="text-purple-400">1,240</span>,
                                    </div>
                                    <div className="pl-4">
                                        <span className="text-blue-400">"revenue"</span>: <span className="text-purple-400">"$45,200"</span>
                                    </div>
                                    <div className="text-green-400">{"}"}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
