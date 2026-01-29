'use client'

import { useState, useEffect } from 'react'
import styles from './preloader.module.css'

export default function Preloader() {
    const [loading, setLoading] = useState(true)
    const [exit, setExit] = useState(false)

    useEffect(() => {
        const timer = setTimeout(() => {
            setExit(true)
            setTimeout(() => setLoading(false), 800)
        }, 1500)
        return () => clearTimeout(timer)
    }, [])

    if (!loading) return null

    return (
        <div className={`${styles.overlay} ${exit ? styles.fadeOut : ''}`}>
            <div className={styles.content}>
                <div className={styles.logo}>
                    <span className={styles.spark}>Spark</span>
                    <span className={styles.worke}>Worke</span>
                </div>
                <div className={styles.progressBar}>
                    <div className={styles.progressFill}></div>
                </div>
                <p className={styles.status}>Initializing Secure Workspace...</p>
            </div>
        </div>
    )
}
