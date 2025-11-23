'use client'

import { useState } from 'react'
import { login, signup } from './actions'
import { Logo } from '../components/Icons'

export default function LoginPage() {
    const [isSignUp, setIsSignUp] = useState(false)

    return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-2 font-bold text-2xl mb-2">
                        <Logo className="w-8 h-8 text-blue-500" />
                        <span>Tethered</span>
                    </div>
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
                            className="w-full py-3 bg-white text-black rounded-lg font-bold hover:bg-zinc-200 transition-colors mt-2"
                        >
                            {isSignUp ? 'Sign Up' : 'Sign In'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <button
                            onClick={() => setIsSignUp(!isSignUp)}
                            className="text-sm text-zinc-500 hover:text-white transition-colors"
                        >
                            {isSignUp
                                ? 'Already have an account? Sign In'
                                : "Don't have an account? Sign Up"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
