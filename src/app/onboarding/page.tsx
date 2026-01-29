'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import styles from './onboarding.module.css'

export default function Onboarding() {
    const [step, setStep] = useState<'choice' | 'create' | 'join'>('choice')
    const [companyName, setCompanyName] = useState('')
    const [companySearchId, setCompanySearchId] = useState('')
    const [internalUser, setInternalUser] = useState('')
    const [internalPass, setInternalPass] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const supabase = createClient()
    const router = useRouter()

    const handleCreateCompany = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // Generated ID: NAME-XXXX
        const randomId = Math.floor(1000 + Math.random() * 9000)
        const companyId = `${companyName.replace(/\s+/g, '').toUpperCase()}-${randomId}`

        const { data, error } = await supabase.from('companies').insert({
            name: companyName,
            company_id: companyId,
            owner_id: user.id
        }).select().single()

        if (error) {
            setError(error.message)
        } else {
            // Add owner as a member
            await supabase.from('company_members').insert({
                company_id: data.id,
                user_id: user.id,
                role: 'OWNER',
                is_approved: true
            })
            router.push(`/dashboard/${data.company_id}`)
        }
        setLoading(false)
    }

    const handleJoinCompany = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // 1. Search for company
        const { data: company, error: searchError } = await supabase
            .from('companies')
            .select('id, company_id')
            .eq('company_id', companySearchId)
            .single()

        if (searchError || !company) {
            setError('Company not found')
            setLoading(false)
            return
        }

        // 2. Attempt to join with admin credentials
        // Note: In a real system, we'd verify the internal_password properly.
        // For this MVP, we verify if credentials match what the admin set.
        const { data: member, error: joinError } = await supabase
            .from('company_members')
            .insert({
                company_id: company.id,
                user_id: user.id,
                internal_username: internalUser,
                internal_password: internalPass, // In prod, this would be hashed/checked differently
                is_approved: false // Pending admin approval or auto-approve if creds correct
            })

        if (joinError) {
            setError('Failed to join or already a member')
        } else {
            router.push(`/dashboard/${company.company_id}/pending`)
        }
        setLoading(false)
    }

    return (
        <div className={styles.container}>
            <div className={`${styles.card} glass animate-fade-in`}>
                {step === 'choice' && (
                    <>
                        <h1>Welcome to Sparkworke</h1>
                        <p className={styles.subtitle}>Let's set up your workspace</p>
                        <div className={styles.choiceGrid}>
                            <button
                                onClick={() => setStep('create')}
                                className={styles.choiceBtn}
                            >
                                <div className={styles.icon}>🏢</div>
                                <h3>Create Company</h3>
                                <p>Start a new private panel for your agency</p>
                            </button>
                            <button
                                onClick={() => setStep('join')}
                                className={styles.choiceBtn}
                            >
                                <div className={styles.icon}>🔑</div>
                                <h3>Join Company</h3>
                                <p>Join an existing panel with admin credentials</p>
                            </button>
                        </div>
                    </>
                )}

                {step === 'create' && (
                    <>
                        <button onClick={() => setStep('choice')} className={styles.backBtn}>← Back</button>
                        <h1>New Company</h1>
                        <form onSubmit={handleCreateCompany} className={styles.form}>
                            <div className={styles.inputGroup}>
                                <label>Company Name</label>
                                <input
                                    placeholder="e.g. Sparkworke Agency"
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                    required
                                />
                            </div>
                            <button type="submit" className={styles.submitBtn} disabled={loading}>
                                {loading ? 'Creating...' : 'Create Panel'}
                            </button>
                        </form>
                    </>
                )}

                {step === 'join' && (
                    <>
                        <button onClick={() => setStep('choice')} className={styles.backBtn}>← Back</button>
                        <h1>Join Workspace</h1>
                        {error && <div className={styles.error}>{error}</div>}
                        <form onSubmit={handleJoinCompany} className={styles.form}>
                            <div className={styles.inputGroup}>
                                <label>Company ID</label>
                                <input
                                    placeholder="SPARK-001"
                                    value={companySearchId}
                                    onChange={(e) => setCompanySearchId(e.target.value)}
                                    required
                                />
                            </div>
                            <div className={styles.inputGroup}>
                                <label>Admin Username</label>
                                <input
                                    placeholder="The username admin gave you"
                                    value={internalUser}
                                    onChange={(e) => setInternalUser(e.target.value)}
                                    required
                                />
                            </div>
                            <div className={styles.inputGroup}>
                                <label>Admin Password</label>
                                <input
                                    type="password"
                                    placeholder="The password admin gave you"
                                    value={internalPass}
                                    onChange={(e) => setInternalPass(e.target.value)}
                                    required
                                />
                            </div>
                            <button type="submit" className={styles.submitBtn} disabled={loading}>
                                {loading ? 'Joining...' : 'Request Access'}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    )
}
