'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import styles from './finances.module.css'

export default function Finances({ params }: { params: { companyId: string } }) {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        companyProfit: 0,
        paidCommissions: 0,
        pendingCommissions: 0,
    })
    const [history, setHistory] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        async function fetchFinanceData() {
            setLoading(true)

            // 1. Get company internal UUID
            const { data: company } = await supabase
                .from('companies')
                .select('id')
                .eq('company_id', params.companyId)
                .single()

            if (company) {
                // 2. Get projects for revenue
                const { data: projects } = await supabase
                    .from('projects')
                    .select('id, name, total_value')
                    .eq('company_id', company.id)

                const revenue = projects?.reduce((acc, p) => acc + (p.total_value || 0), 0) || 0

                // 3. Get tasks for commissions and profit
                // We'll join tasks with projects to ensure they belong to this company
                const projectIds = projects?.map(p => p.id) || []
                const { data: tasks } = await supabase
                    .from('tasks')
                    .select('id, title, status, commission_amount, payout_status, project_id, created_at')
                    .in('project_id', projectIds)

                const pending = tasks?.filter(t => t.payout_status === 'PENDING').reduce((acc, t) => acc + Number(t.commission_amount || 0), 0) || 0
                const paid = tasks?.filter(t => t.payout_status === 'PAID').reduce((acc, t) => acc + Number(t.commission_amount || 0), 0) || 0

                // Simplified Profit = Revenue - (Paid Commissions + Pending Commissions)
                const profit = revenue - (pending + paid)

                setStats({
                    totalRevenue: revenue,
                    companyProfit: profit,
                    paidCommissions: paid,
                    pendingCommissions: pending
                })

                // 4. Format history
                const formattedHistory = tasks?.map(t => {
                    const project = projects?.find(p => p.id === t.project_id)
                    return {
                        id: t.id,
                        project: project?.name || 'Unknown',
                        client: 'Internal', // Placeholder
                        amount: t.commission_amount || 0,
                        date: new Date(t.created_at).toLocaleDateString(),
                        status: t.payout_status
                    }
                }) || []

                setHistory(formattedHistory)
            }
            setLoading(false)
        }
        fetchFinanceData()
    }, [params.companyId])

    if (loading) return <div className={styles.loading}>Loading Financial Data...</div>

    return (
        <div className={styles.financeContainer}>
            <header className={styles.header}>
                <h1>Internal Finance Tracker</h1>
                <button className={styles.exportBtn}>Export Reports (PDF/CSV)</button>
            </header>

            <div className={styles.statsGrid}>
                <div className={`${styles.statCard} glass`}>
                    <span className={styles.label}>Total Revenue</span>
                    <span className={styles.value}>${stats.totalRevenue.toLocaleString()}</span>
                </div>
                <div className={`${styles.statCard} glass`}>
                    <span className={styles.label}>Company Profit</span>
                    <span className={styles.value} style={{ color: '#2BAC76' }}>${stats.companyProfit.toLocaleString()}</span>
                </div>
                <div className={`${styles.statCard} glass`}>
                    <span className={styles.label}>Pending Commissions</span>
                    <span className={styles.value} style={{ color: '#ed5a46' }}>${stats.pendingCommissions.toLocaleString()}</span>
                </div>
            </div>

            <div className={`${styles.historyCard} glass`}>
                <h3>Commission & Payout History</h3>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Task / Project</th>
                            <th>Recipient</th>
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {history.map(item => (
                            <tr key={item.id}>
                                <td>{item.project} - {item.title || 'Task'}</td>
                                <td>Admin</td>
                                <td>${item.amount.toLocaleString()}</td>
                                <td>{item.date}</td>
                                <td>
                                    <span className={`${styles.badge} ${styles[item.status]}`}>
                                        {item.status}
                                    </span>
                                </td>
                                <td>
                                    <button className={styles.manageBtn}>Manage</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
