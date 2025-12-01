import Link from "next/link";
import { Logo } from "../Icons";

export function Navbar() {
    return (
        <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/50 backdrop-blur-xl">
            <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl tracking-tight hover:opacity-80 transition-opacity">
                    <Logo className="w-6 h-6 text-blue-500" />
                    <span>Tethered</span>
                </Link>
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
    );
}
