import { ArrowRight, Check, Github, Layout, LinkIcon, Play, Zap, Logo } from "./components/Icons";

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-blue-500/30">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/50 backdrop-blur-xl">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <Logo className="w-6 h-6 text-blue-500" />
            <span>Tethered</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#integrations" className="hover:text-white transition-colors">Integrations</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
          </div>
          <div className="flex items-center gap-4">
            <a href="/login" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors hidden sm:block">Sign In</a>
            <a href="/login" className="bg-white text-black px-4 py-2 rounded-full text-sm font-medium hover:bg-zinc-200 transition-colors">
              Get Started
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-20" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-blue-500/20 blur-[120px] rounded-full pointer-events-none" />

        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-blue-400 mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              Live Collaboration Reimagined
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
              Stay in Sync, <br />
              Not in Screenshots.
            </h1>
            <p className="text-lg md:text-xl text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              A collaborative whiteboard with limitless options for embedding live data.
              Track metrics, manage projects, and brainstorm with context that never goes stale.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="/login" className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-medium transition-all flex items-center justify-center gap-2 group">
                Start for free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
              <button className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-full font-medium transition-all flex items-center justify-center gap-2">
                <Play className="w-4 h-4" />
                Watch Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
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

      {/* Integrations Marquee (Simulated) */}
      <section id="integrations" className="py-24 overflow-hidden">
        <div className="container mx-auto px-6 mb-12 text-center">
          <h2 className="text-2xl font-bold text-zinc-400">Powering workflows with your favorite tools</h2>
        </div>

        <div className="relative flex overflow-x-hidden group">
          <div className="animate-marquee whitespace-nowrap flex gap-12 items-center">
            {/* Repeated logos for marquee effect */}
            {[1, 2, 3, 4].map((_, i) => (
              <div key={i} className="flex gap-12 items-center opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                <span className="text-2xl font-bold flex items-center gap-2"><Github className="w-6 h-6" /> GitHub</span>
                <span className="text-2xl font-bold">Jira</span>
                <span className="text-2xl font-bold">Notion</span>
                <span className="text-2xl font-bold">Slack</span>
                <span className="text-2xl font-bold">Linear</span>
                <span className="text-2xl font-bold">Figma</span>
                <span className="text-2xl font-bold">Google Sheets</span>
                <span className="text-2xl font-bold">Salesforce</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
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

      {/* CTA */}
      <section className="py-32 text-center">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-bold mb-8">Ready to get Tethered?</h2>
          <p className="text-xl text-zinc-400 mb-10 max-w-2xl mx-auto">
            Join thousands of teams who have stopped taking screenshots and started collaborating with live data.
          </p>
          <a href="/login" className="px-10 py-5 bg-white text-black rounded-full font-bold text-lg hover:bg-zinc-200 transition-colors inline-block">
            Get Started for Free
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 bg-black">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-2">
              <div className="flex items-center gap-2 font-bold text-xl mb-4">
                <Logo className="w-6 h-6 text-blue-500" />
                <span>Tethered</span>
              </div>
              <p className="text-zinc-500 max-w-sm">
                Where your strategy, data, and ideas live together in real time.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Product</h4>
              <ul className="space-y-2 text-zinc-500 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Changelog</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Company</h4>
              <ul className="space-y-2 text-zinc-500 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-zinc-600">
            <p>© 2024 Tethered Inc. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
