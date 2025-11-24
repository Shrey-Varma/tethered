export function CTA() {
    return (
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
    );
}
