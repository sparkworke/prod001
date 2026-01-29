'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from '../signin/auth.module.css'

export default function SignUp() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    const supabase = createClient()
    const router = useRouter()

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: `${window.location.origin}/auth/callback`,
            },
        })

        if (error) {
            setError(error.message)
        } else {
            setSuccess(true)
        }
        setLoading(false)
    }

    if (success) {
        return (
            <div className={styles.authContainer}>
                <div className={`${styles.authCard} glass animate-fade-in`}>
                    <h1>Check your email</h1>
                    <p className={styles.subtitle}>We've sent a verification link to {email}</p>
                    <button onClick={() => router.push('/auth/signin')} className={styles.submitBtn}>
                        Back to Sign In
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className={styles.authContainer}>
            <div className={`${styles.authCard} glass animate-fade-in`}>
                <h1>Create Account</h1>
                <p className={styles.subtitle}>Start building your company panel</p>

                {error && <div className={styles.error}>{error}</div>}

                <form onSubmit={handleSignUp} className={styles.form}>
                    <div className={styles.inputGroup}>
                        <label>Email</label>
                        <input
                            type="email"
                            placeholder="name@company.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className={styles.inputGroup}>
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className={styles.submitBtn} disabled={loading}>
                        {loading ? 'Creating account...' : 'Sign Up'}
                    </button>
                </form>

                <p className={styles.footer}>
                    Already have an account? <Link href="/auth/signin">Sign In</Link>
                </p>
            </div>
        </div>
    )
}
