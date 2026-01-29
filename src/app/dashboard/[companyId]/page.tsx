'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import styles from './dashboard.module.css'

export default function Overview({ params }: { params: { companyId: string } }) {
    const [stats, setStats] = useState({
        activeRevenue: 0,
        openTasks: 0,
        pendingProfit: 0
    })
    const [myTasks, setMyTasks] = useState<any[]>([])
    const [activity, setActivity] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        async function fetchOverviewData() {
            setLoading(true)
            const { data: company } = await supabase
                .from('companies')
                .select('id')
                .eq('company_id', params.companyId)
                .single()

            if (company) {
                const { data: projects } = await supabase
                    .from('projects')
                    .select('id, name, total_value')
                    .eq('company_id', company.id)

                const rev = projects?.reduce((acc, p) => acc + (p.total_value || 0), 0) || 0

                const projectIds = projects?.map(p => p.id) || []
                const { data: tasks } = await supabase
                    .from('tasks')
                    .select('id, title, status, priority, commission_amount, payout_status, created_at, project_id')
                    .in('project_id', projectIds)

                const open = tasks?.filter(t => t.status !== 'COMPLETED').length || 0
                const pendingComm = tasks?.filter(t => t.payout_status === 'PENDING').reduce((acc, t) => acc + Number(t.commission_amount || 0), 0) || 0

                setStats({
                    activeRevenue: rev,
                    openTasks: open,
                    pendingProfit: rev - pendingComm
                })

                setActivity(tasks?.slice(0, 5).map(t => ({
                    user: 'Team',
                    action: 'updated',
                    target: t.title,
                    time: new Date(t.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                })) || [])

                setMyTasks(tasks?.filter(t => t.status !== 'COMPLETED').slice(0, 3).map(t => ({
                    title: t.title,
                    project: projects?.find(p => p.id === t.project_id)?.name || 'Project',
                    priority: t.priority,
                    due: 'Soon'
                })) || [])
            }
            setLoading(false)
        }
        fetchOverviewData()
    }, [params.companyId])

    if (loading) return <div className={styles.loading}>Loading Command Center...</div>

    return (
        <div className={styles.commandCenter}>
            <header className={styles.ccHeader}>
                <div>
                    <h1 className={styles.greeting}>Good morning, Admin! 👋</h1>
                    <p className={styles.subGreeting}>Here's what's happening in your workspace today.</p>
                </div>
                <div className={styles.ccDate}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</div>
            </header>

            <div className={styles.topStats}>
                <div className={`${styles.ccStat} glass`}>
                    <span className={styles.ccLabel}>Active Revenue</span>
                    <span className={styles.ccValue}>${stats.activeRevenue.toLocaleString()}</span>
                    <div className={styles.ccTrend}>Live</div>
                </div>
                <div className={`${styles.ccStat} glass`}>
                    <span className={styles.ccLabel}>Team Open Tasks</span>
                    <span className={styles.ccValue}>{stats.openTasks}</span>
                    <div className={styles.ccTrend}>Active</div>
                </div>
                <div className={`${styles.ccStat} glass`}>
                    <span className={styles.ccLabel}>Estimated Profit</span>
                    <span className={styles.ccValue}>${stats.pendingProfit.toLocaleString()}</span>
                </div>
            </div>

            <div className={styles.dashboardGrid}>
                <section className={`${styles.tasksSection} glass`}>
                    <div className={styles.sectionHeader}>
                        <h3>My Tasks</h3>
                        <button className={styles.viewAll}>View All</button>
                    </div>
                    <div className={styles.taskList}>
                        {myTasks.length > 0 ? myTasks.map((task, i) => (
                            <div key={i} className={styles.taskItem}>
                                <input type="checkbox" className={styles.check} readOnly />
                                <div className={styles.taskInfo}>
                                    <div className={styles.taskTitle}>{task.title}</div>
                                    <div className={styles.taskMeta}>
                                        <span>{task.project}</span>
                                        <span className={`${styles.priority} ${styles[task.priority]}`}>{task.priority}</span>
                                    </div>
                                </div>
                                <div className={styles.due}>{task.due}</div>
                            </div>
                        )) : <p className={styles.noData}>No active tasks found.</p>}
                    </div>
                </section>

                <section className={`${styles.activitySection} glass`}>
                    <div className={styles.sectionHeader}>
                        <h3>Recent Activity</h3>
                    </div>
                    <div className={styles.activityFeed}>
                        {activity.length > 0 ? activity.map((act, i) => (
                            <div key={i} className={styles.actItem}>
                                <div className={styles.actDot}></div>
                                <div className={styles.actContent}>
                                    <p><strong>{act.user}</strong> {act.action} <strong>{act.target}</strong></p>
                                    <span>{act.time}</span>
                                </div>
                            </div>
                        )) : <p className={styles.noData}>No recent activity.</p>}
                    </div>
                </section>
            </div>
        </div>
    )
}
