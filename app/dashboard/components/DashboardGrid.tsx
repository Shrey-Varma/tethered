export function DashboardGrid() {
    return (
        <main className="container mx-auto px-6 py-12">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
                <div className="grid md:grid-cols-3 gap-6">
                    <div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/10">
                        <h2 className="text-xl font-bold mb-2">Projects</h2>
                        <p className="text-zinc-400">You have 0 active projects.</p>
                    </div>
                    <div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/10">
                        <h2 className="text-xl font-bold mb-2">Team</h2>
                        <p className="text-zinc-400">Manage your team members.</p>
                    </div>
                    <div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/10">
                        <h2 className="text-xl font-bold mb-2">Settings</h2>
                        <p className="text-zinc-400">Configure your account.</p>
                    </div>
                </div>
            </div>
        </main>
    );
}
