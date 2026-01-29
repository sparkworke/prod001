'use client'

import Link from 'next/link'
import styles from './landing.module.css'

export default function Contact() {
    return (
        <div className={styles.root}>
            <nav className={styles.nav}>
                <div className={styles.navContent}>
                    <Link href="/" className={styles.logo}>SparkWorke</Link>
                </div>
            </nav>

            <header className={styles.pageHeader}>
                <h1 className="animate-fade-in">Get in Touch</h1>
                <p className={styles.subtitle}>We'd love to hear from you. Send us a message below.</p>
            </header>

            <section className={styles.contentSection}>
                <form className={`${styles.contactForm} glass animate-fade-in`}>
                    <div className={styles.formGroup}>
                        <label>Name</label>
                        <input type="text" placeholder="Your Name" />
                    </div>
                    <div className={styles.formGroup}>
                        <label>Email</label>
                        <input type="email" placeholder="your@email.com" />
                    </div>
                    <div className={styles.formGroup}>
                        <label>Message</label>
                        <textarea rows={5} placeholder="How can we help?"></textarea>
                    </div>
                    <button type="button" className={styles.submitBtn}>Send Message</button>
                </form>
            </section>
        </div>
    )
}
