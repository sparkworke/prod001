'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from './auth.module.css'

export default function SignIn() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const supabase = createClient()
    const router = useRouter()

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            setError(error.message)
        } else {
            router.push('/onboarding')
        }
        setLoading(false)
    }

    const handleOAuth = async (provider: 'google' | 'discord') => {
        await supabase.auth.signInWithOAuth({
            provider,
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        })
    }

    return (
        <div className={styles.authContainer}>
            <div className={`${styles.authCard} glass animate-fade-in`}>
                <h1>Sign In</h1>
                <p className={styles.subtitle}>Welcome back to Sparkworke Panel</p>

                {error && <div className={styles.error}>{error}</div>}

                <form onSubmit={handleSignIn} className={styles.form}>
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
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className={styles.divider}>
                    <span>or continue with</span>
                </div>

                <div className={styles.oauthGroup}>
                    <button onClick={() => handleOAuth('google')} className={styles.oauthBtn}>
                        Google
                    </button>
                    <button onClick={() => handleOAuth('discord')} className={styles.oauthBtn}>
                        Discord
                    </button>
                </div>

                <p className={styles.footer}>
                    Don't have an account? <Link href="/auth/signup">Sign Up</Link>
                </p>
            </div>
        </div>
    )
}
