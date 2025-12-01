import { Github, Jira, Notion, Slack, Linear, Figma, GoogleSheets, Salesforce } from "../Icons";

const integrations = [
    { name: "GitHub", Icon: Github },
    { name: "Jira", Icon: Jira },
    { name: "Notion", Icon: Notion },
    { name: "Slack", Icon: Slack },
    { name: "Linear", Icon: Linear },
    { name: "Figma", Icon: Figma },
    { name: "Google Sheets", Icon: GoogleSheets },
    { name: "Salesforce", Icon: Salesforce },
];

export function Integrations() {
    return (
        <section id="integrations" className="py-24 overflow-hidden">
            <div className="container mx-auto px-6 mb-12 text-center">
                <h2 className="text-2xl font-bold text-zinc-400">Powering workflows with your favorite tools</h2>
            </div>

            <div className="relative flex overflow-x-hidden">
                <div className="animate-marquee whitespace-nowrap flex gap-16 items-center">
                    {/* First set of logos */}
                    {integrations.map((integration, i) => (
                        <div key={`set1-${i}`} className="flex items-center gap-3 opacity-50 hover:opacity-100 transition-opacity duration-300">
                            <integration.Icon className="w-8 h-8" />
                            <span className="text-2xl font-bold">{integration.name}</span>
                        </div>
                    ))}
                    {/* Duplicate set for seamless loop */}
                    {integrations.map((integration, i) => (
                        <div key={`set2-${i}`} className="flex items-center gap-3 opacity-50 hover:opacity-100 transition-opacity duration-300">
                            <integration.Icon className="w-8 h-8" />
                            <span className="text-2xl font-bold">{integration.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
