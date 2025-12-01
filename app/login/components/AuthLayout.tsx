import Link from "next/link";
import { Logo } from "../../components/Icons";

interface AuthLayoutProps {
    isSignUp: boolean;
    children: React.ReactNode;
}

export function AuthLayout({ isSignUp, children }: AuthLayoutProps) {
    return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <Link href="/dashboard" className="inline-flex items-center justify-center gap-2 font-bold text-2xl mb-2 hover:opacity-80 transition-opacity">
                        <Logo className="w-8 h-8 text-blue-500" />
                        <span>Tethered</span>
                    </Link>
                    <h1 className="text-2xl font-bold text-zinc-200">
                        {isSignUp ? 'Create an account' : 'Welcome back'}
                    </h1>
                    <p className="text-zinc-500 mt-2">
                        {isSignUp
                            ? 'Enter your email below to create your account'
                            : 'Enter your email below to sign in to your account'}
                    </p>
                </div>

                <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-8 backdrop-blur-xl">
                    {children}
                </div>
            </div>
        </div>
    );
}
