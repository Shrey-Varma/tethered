'use client'

import { useState } from 'react'
import OneTapComponent from './one-tap'
import { AuthLayout } from './components/AuthLayout'
import { LoginForm } from './components/LoginForm'

export default function LoginPage() {
    const [isSignUp, setIsSignUp] = useState(false)

    return (
        <>
            <OneTapComponent />
            <AuthLayout isSignUp={isSignUp}>
                <LoginForm isSignUp={isSignUp} setIsSignUp={setIsSignUp} />
            </AuthLayout>
        </>
    )
}
