'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import styles from './projects.module.css'

export default function Projects({ params }: { params: { companyId: string } }) {
    const [projects, setProjects] = useState<any[]>([])
    const [tasks, setTasks] = useState<Card[]>([])
    const [loading, setLoading] = useState(true)
    const [activeProjectId, setActiveProjectId] = useState<string | null>(null)
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
    const [newTaskTitle, setNewTaskTitle] = useState('')
    const [newTaskStatus, setNewTaskStatus] = useState('TO_DO')
    const supabase = createClient()

    interface Card {
        id: string
        title: string
        date: string
        tag?: string
        status: string
        priority?: 'Low' | 'Medium' | 'High' | 'Urgent'
        assignee?: string
    }

    interface List {
        id: string
        title: string
        cards: Card[]
    }

    useEffect(() => {
        async function fetchData() {
            setLoading(true)
            const { data: company } = await supabase
                .from('companies')
                .select('id')
                .eq('company_id', params.companyId)
                .single()

            if (company) {
                const { data: projectsData } = await supabase
                    .from('projects')
                    .select('*')
                    .eq('company_id', company.id)

                setProjects(projectsData || [])

                if (projectsData && projectsData.length > 0) {
                    const firstProjectId = projectsData[0].id
                    setActiveProjectId(prev => prev || firstProjectId)
                }
            }
            setLoading(false)
        }
        fetchData()
    }, [params.companyId])

    const fetchTasks = async () => {
        if (!activeProjectId) return
        const { data: tasksData } = await supabase
            .from('tasks')
            .select('*')
            .eq('project_id', activeProjectId)

        const formattedTasks: Card[] = (tasksData || []).map(t => ({
            id: t.id,
            title: t.title,
            date: new Date(t.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            status: t.status,
            priority: t.priority,
            assignee: t.assignee_id ? t.assignee_id.substring(0, 1).toUpperCase() : undefined
        }))
        setTasks(formattedTasks)
    }

    useEffect(() => {
        fetchTasks()
    }, [activeProjectId])

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newTaskTitle || !activeProjectId) return

        const { error } = await supabase
            .from('tasks')
            .insert([{
                title: newTaskTitle,
                status: newTaskStatus,
                project_id: activeProjectId,
                priority: 'Medium'
            }])

        if (!error) {
            setNewTaskTitle('')
            setIsTaskModalOpen(false)
            fetchTasks()
        }
    }

    const statuses = ['TO_DO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED']
    const statusLabels: Record<string, string> = {
        'TO_DO': 'To Do',
        'IN_PROGRESS': 'In Progress',
        'REVIEW': 'Review',
        'COMPLETED': 'Completed'
    }

    const lists: List[] = statuses.map(status => ({
        id: status,
        title: statusLabels[status],
        cards: tasks.filter(t => t.status === status)
    }))

    const activeProject = projects.find(p => p.id === activeProjectId)

    if (loading) return <div className={styles.loading}>Loading Board...</div>

    return (
        <div className={styles.boardContainer}>
            <header className={styles.boardHeader}>
                <div className={styles.projectSwitcher}>
                    <h2 className={styles.boardTitle}>{activeProject?.name || 'Select Project'}</h2>
                    <select
                        value={activeProjectId || ''}
                        onChange={(e) => setActiveProjectId(e.target.value)}
                        className={styles.projectSelect}
                    >
                        {projects.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                </div>
                <div className={styles.boardActions}>
                    <button className={styles.actionBtn}>🔍 Search</button>
                    <button className={styles.shareBtn}>Share</button>
                </div>
            </header>

            <main className={styles.boardMain}>
                {lists.map((list) => (
                    <div key={list.id} className={styles.list}>
                        <div className={styles.listHeader}>
                            <span>{list.title}</span>
                            <span className={styles.listCount}>{list.cards.length}</span>
                        </div>
                        <div className={styles.cardContainer}>
                            {list.cards.map((card) => (
                                <div key={card.id} className={styles.card}>
                                    <div className={styles.cardMeta}>
                                        {card.tag && <div className={styles.cardTag}>{card.tag}</div>}
                                        {card.priority && (
                                            <div className={`${styles.priority} ${styles[card.priority]}`}>
                                                {card.priority}
                                            </div>
                                        )}
                                    </div>
                                    <p className={styles.cardTitle}>{card.title}</p>
                                    <div className={styles.cardFooter}>
                                        <span className={styles.cardDate}>🕒 {card.date}</span>
                                        {card.assignee && <div className={styles.assignee}>{card.assignee}</div>}
                                    </div>
                                </div>
                            ))}
                            <button
                                onClick={() => {
                                    setNewTaskStatus(list.id)
                                    setIsTaskModalOpen(true)
                                }}
                                className={styles.addCardBtn}
                            >
                                + Add a card
                            </button>
                        </div>
                    </div>
                ))}
            </main>

            {isTaskModalOpen && (
                <div className={styles.modalOverlay}>
                    <div className={`${styles.modal} glass`}>
                        <h3>Create Task in {statusLabels[newTaskStatus]}</h3>
                        <form onSubmit={handleCreateTask}>
                            <input
                                className={styles.modalInput}
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                placeholder="Task title..."
                                autoFocus
                            />
                            <div className={styles.modalActions}>
                                <button type="button" onClick={() => setIsTaskModalOpen(false)}>Cancel</button>
                                <button type="submit" className={styles.submitBtn}>Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
