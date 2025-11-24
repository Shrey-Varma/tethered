import { Google } from "../../components/Icons";
import { login, signup, signInWithGoogle } from "../actions";

interface LoginFormProps {
    isSignUp: boolean;
    setIsSignUp: (isSignUp: boolean) => void;
}

export function LoginForm({ isSignUp, setIsSignUp }: LoginFormProps) {
    return (
        <>
            {/* Google Sign-In Button */}
            <form>
                <button
                    formAction={signInWithGoogle}
                    className="w-full py-3 px-4 bg-white hover:bg-zinc-100 text-black rounded-lg font-medium transition-colors flex items-center justify-center gap-3 cursor-pointer"
                >
                    <Google className="w-5 h-5" />
                    Continue with Google
                </button>
            </form>

            {/* OR Separator */}
            <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                    <span className="bg-zinc-900/50 px-2 text-zinc-500">OR</span>
                </div>
            </div>

            {/* Email/Password Form */}
            <form className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1.5" htmlFor="email">
                        Email
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="name@example.com"
                        required
                        className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-white placeholder:text-zinc-600 transition-all"
                    />
                </div>
                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-medium text-zinc-400" htmlFor="password">
                            Password
                        </label>
                        {!isSignUp && (
                            <a href="/reset-password" className="text-xs text-blue-500 hover:text-blue-400 transition-colors">
                                Forgot password?
                            </a>
                        )}
                    </div>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        required
                        className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-white placeholder:text-zinc-600 transition-all"
                    />
                </div>

                <button
                    formAction={isSignUp ? signup : login}
                    className="w-full py-3 bg-white text-black rounded-lg font-bold hover:bg-zinc-200 transition-colors mt-2 cursor-pointer"
                >
                    {isSignUp ? 'Sign Up' : 'Sign In'}
                </button>
            </form>

            <div className="mt-6 text-center">
                <button
                    onClick={() => setIsSignUp(!isSignUp)}
                    className="text-sm text-zinc-500 hover:text-white transition-colors cursor-pointer"
                >
                    {isSignUp
                        ? 'Already have an account? Sign In'
                        : "Don't have an account? Sign Up"}
                </button>
            </div>
        </>
    );
}
