'use client'

import { updatePassword } from '../login/actions'
import { Logo } from '../components/Icons'
import Link from 'next/link'

export default function UpdatePasswordPage() {
    return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <Link href="/" className="flex items-center justify-center gap-2 font-bold text-2xl mb-4 hover:opacity-80 transition-opacity">
                        <Logo className="w-8 h-8 text-blue-500" />
                        <span>Tethered</span>
                    </Link>
                    <h1 className="text-2xl font-bold text-zinc-200">
                        Update your password
                    </h1>
                    <p className="text-zinc-500 mt-2">
                        Enter your new password below
                    </p>
                </div>

                <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-8 backdrop-blur-xl">
                    <form className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-zinc-400 mb-1.5" htmlFor="password">
                                New Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                minLength={6}
                                className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-white placeholder:text-zinc-600 transition-all"
                            />
                        </div>

                        <button
                            formAction={updatePassword}
                            className="w-full py-3 bg-white text-black rounded-lg font-bold hover:bg-zinc-200 transition-colors mt-2"
                        >
                            Update Password
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}
