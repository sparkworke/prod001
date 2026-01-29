'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, MessageSquare, Bell, Kanban, Wallet, ChevronDown, Plus, Radio, User, LogOut } from 'lucide-react'
import styles from './dashboard.module.css'
import ThemeToggle from '@/components/ThemeToggle'

export default function DashboardLayout({
    children,
    params
}: {
    children: React.ReactNode,
    params: { companyId: string }
}) {
    const [user, setUser] = useState<any>(null)
    const [company, setCompany] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const pathname = usePathname()
    const router = useRouter()
    const supabase = createClient()

    useEffect(() => {
        async function getInitialData() {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                router.push('/auth/login')
                return
            }
            setUser(user)

            const { data: companyData } = await supabase
                .from('companies')
                .select('*')
                .eq('company_id', params.companyId)
                .single()

            if (!companyData) {
                router.push('/onboarding')
                return
            }
            setCompany(companyData)
            setLoading(false)
        }
        getInitialData()
    }, [params.companyId])

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.push('/auth/login')
    }

    if (loading) return <div className={styles.loading}>Loading Workspace...</div>

    const navItems = [
        { name: 'Home', href: `/dashboard/${params.companyId}`, icon: <LayoutDashboard size={18} /> },
        { name: 'Chat', href: `/dashboard/${params.companyId}/messages`, icon: <MessageSquare size={18} /> },
        { name: 'Activity', href: `/dashboard/${params.companyId}/activity`, icon: <Bell size={18} /> },
        { name: 'Projects', href: `/dashboard/${params.companyId}/projects`, icon: <Kanban size={18} /> },
        { name: 'Finances', href: `/dashboard/${params.companyId}/finances`, icon: <Wallet size={18} /> },
    ]

    return (
        <div className={styles.dashboardRoot}>
            <aside className={styles.sidebar}>
                <div className={styles.sidebarHeader}>
                    <div className={styles.workspaceInfo}>
                        <div className={styles.logo}>SparkWorke</div>
                        <ChevronDown size={14} className={styles.workspaceToggle} />
                    </div>
                    <div className={styles.companyBadge}>{company?.name}</div>
                </div>

                <div className={styles.sidebarScroll}>
                    <nav className={styles.nav}>
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`${styles.navItem} ${pathname === item.href ? styles.active : ''}`}
                            >
                                {item.icon}
                                <span className={styles.navName}>{item.name}</span>
                            </Link>
                        ))}
                    </nav>

                    <div className={styles.sidebarSection}>
                        <div className={styles.sectionHeader}>
                            <span>Spaces</span>
                            <Plus size={14} className={styles.addIcon} />
                        </div>
                        <div className={styles.sectionItems}>
                            <div className={styles.channelItem}>
                                <Radio size={14} className={styles.channelHash} />
                                Infrastructure
                            </div>
                            <div className={styles.channelItem}>
                                <Radio size={14} className={styles.channelHash} />
                                Design
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.sidebarFooter}>
                    <div className={styles.navItem} style={{ padding: 0, background: 'none' }}>
                        <User size={18} />
                        <span>Profile</span>
                    </div>
                    <ThemeToggle />
                </div>
            </aside>

            <main className={styles.mainContent}>
                <header className={styles.topHeader}>
                    <div className={styles.headerTitle}>
                        {pathname.includes('projects') ? 'Projects' : 'Home'}
                    </div>
                </header>
                <section className={styles.pageContent}>
                    {children}
                </section>
            </main>
        </div>
    )
}
