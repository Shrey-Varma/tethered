import { Github } from "../Icons";

export function Integrations() {
    return (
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
    );
}
