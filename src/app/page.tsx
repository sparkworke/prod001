'use client'

import Link from 'next/link'
import styles from './landing.module.css'
import ThemeToggle from '@/components/ThemeToggle'
import { Play, Check, MousePointer2, Layout, MessageSquare, PieChart, Users, Zap, Shield, Globe } from 'lucide-react'

export default function Home() {
  const gridFeatures = [
    { label: 'Tasks', icon: <Layout size={24} /> },
    { label: 'Chat', icon: <MessageSquare size={24} /> },
    { label: 'Finances', icon: <PieChart size={24} /> },
    { label: 'Workforce', icon: <Users size={24} /> },
    { label: 'Automations', icon: <Zap size={24} /> },
    { label: 'Security', icon: <Shield size={24} /> },
    { label: 'Worldwide', icon: <Globe size={24} /> },
    { label: 'Docs', icon: <Check size={24} /> },
  ]

  return (
    <div className={styles.root}>
      <nav className={styles.nav}>
        <div className={styles.navContent}>
          <div className={styles.logo}>SparkWorke</div>
          <div className={styles.navLinks}>
            <Link href="/auth/login" className={styles.loginBtn}>Login</Link>
            <Link href="/auth/signup" className={styles.signupBtn}>Sign Up</Link>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <main className={styles.hero}>
        <div className={styles.heroLayout}>
          <div className={styles.heroLeft}>
            <div className={styles.heroBadge}>Introducing SparkWorke 4.0</div>
            <h1 className={`${styles.title} animate-fade-in`}>
              Create infinite<br />productivity
            </h1>

            <ul className={styles.benefitList}>
              <li className={styles.benefitItem}>
                <Check size={20} className={styles.checkIcon} />
                <span><strong>Cut costs</strong> — All Apps, AI, Projects, Chat + 20 more</span>
              </li>
              <li className={styles.benefitItem}>
                <Check size={20} className={styles.checkIcon} />
                <span><strong>Save time</strong> — Perfect collaboration, context, clarity</span>
              </li>
              <li className={styles.benefitItem}>
                <Check size={20} className={styles.checkIcon} />
                <span><strong>Scale workforce</strong> — Deploy infinite agents and workflows</span>
              </li>
            </ul>

            <div className={styles.heroCta}>
              <Link href="/auth/signup" className={styles.primaryBtn}>
                Get started. It's FREE!
              </Link>
              <p className={styles.noCreditCard}>Forever free. No credit card.</p>
            </div>

            <div className={styles.featurePills}>
              <span className={styles.pillLabel}>ALL APPS MORE DONE IN — CUSTOMIZE YOUR WORKSPACE</span>
              <div className={styles.pillContainer}>
                <span className={styles.pill}>Projects</span>
                <span className={styles.pill}>Chat</span>
                <span className={styles.pill}>Brain MAX</span>
                <span className={styles.pill}>AI Agents</span>
                <span className={styles.pill}>Sprints</span>
                <span className={styles.pill}>Time Tracking</span>
                <span className={styles.pill}>Calendar</span>
                <span className={styles.pill}>Docs</span>
                <span className={styles.pill}>Whiteboards</span>
                <span className={styles.pill}>Automations</span>
                <span className={styles.pill}>Dashboards</span>
                <span className={styles.pill}>Scheduling</span>
              </div>
            </div>
          </div>

          <div className={styles.heroRight}>
            <div className={`${styles.appPreview} glass`}>
              <div className={styles.previewHeader}>
                <div className={styles.previewDots}>
                  <span></span><span></span><span></span>
                </div>
                <span className={styles.previewTitle}>SparkWorke Dashboard</span>
              </div>
              <div className={styles.previewContent}>
                <div className={styles.previewSidebar}></div>
                <div className={styles.previewMain}>
                  <div className={styles.previewCard}></div>
                  <div className={styles.previewCard}></div>
                  <div className={styles.previewCard}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <section className={styles.featureGridSection}>
        <div className={styles.sectionHeading}>
          <h2>All apps, workforce, and clients in SparkWorke.</h2>
          <p>100+ tools replaced to maximize agency human capital.</p>
        </div>

        <div className={styles.gridSystem}>
          {gridFeatures.map((feature, i) => (
            <div key={i} className={styles.gridCell}>
              <div className={styles.cellIcon}>{feature.icon}</div>
              <div className={styles.cellLabel}>{feature.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.featureRow}>
        <div className={styles.rowContent}>
          <h2 className={styles.rowTitle}>Create infinite productivity</h2>
          <ul className={styles.benefitList}>
            <li className={styles.benefitItem}>
              <Check className={styles.check} /> Cut costs
            </li>
            <li className={styles.benefitItem}>
              <Check className={styles.check} /> Direct messaging + Kanban + Finances
            </li>
            <li className={styles.benefitItem}>
              <Check className={styles.check} /> Save time: Perfect collaboration, context, clarity
            </li>
            <li className={styles.benefitItem}>
              <Check className={styles.check} /> Scale workforce — Deploy infinite agents and workflows
            </li>
          </ul>
        </div>
        <div className={styles.rowVisual}>
          <div className={`${styles.shimmer} glass`} style={{ height: '100%' }}></div>
        </div>
      </section>

      <section className={styles.darkSection}>
        <div className={styles.brainLogo}></div>
        <h2 className={styles.title}>SparkWorke Brain</h2>
        <p className={styles.subtitle}>
          The AI-powered OS that thinks with your team. Autonomous workflows,
          intelligent automation, and enterprise-grade security.
        </p>
      </section>

      <footer className={styles.footer}>
        <p>© 2026 SparkWorke. All rights reserved.</p>
      </footer>
    </div>
  )
}
