'use client'

import Link from 'next/link'
import styles from './landing.module.css'

export default function FAQ() {
    const faqs = [
        { q: 'What is SparkWorke?', a: 'SparkWorke is a unified operating system for modern agencies, combining communication, project management, and financial tracking.' },
        { q: 'Is my data secure?', a: 'Yes, we use enterprise-grade encryption and secure identity management via Supabase.' },
        { q: 'How does the commission engine work?', a: 'Admins can set commission rates for employees, and payouts are automatically calculated based on completed tasks.' }
    ]

    return (
        <div className={styles.root}>
            <nav className={styles.nav}>
                <div className={styles.navContent}>
                    <Link href="/" className={styles.logo}>SparkWorke</Link>
                </div>
            </nav>

            <header className={styles.pageHeader}>
                <h1 className="animate-fade-in">Frequently Asked Questions</h1>
                <p className={styles.subtitle}>Everything you need to know about SparkWorke.</p>
            </header>

            <section className={styles.contentSection}>
                {faqs.map((faq, i) => (
                    <div key={i} className={`${styles.faqItem} glass animate-fade-in`}>
                        <h3>{faq.q}</h3>
                        <p>{faq.a}</p>
                    </div>
                ))}
            </section>
        </div>
    )
}
