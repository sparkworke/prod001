'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import styles from './messages.module.css'

interface Message {
    id: string
    content: string
    user_id: string
    created_at: string
    profiles: {
        username: string
        avatar_url?: string
    }
}

interface Channel {
    id: string
    name: string
}

export default function Messages({ params }: { params: { companyId: string } }) {
    const [channels, setChannels] = useState<Channel[]>([])
    const [activeChannel, setActiveChannel] = useState<Channel | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [newMessage, setNewMessage] = useState('')
    const [loading, setLoading] = useState(true)
    const scrollRef = useRef<HTMLDivElement>(null)
    const supabase = createClient()

    useEffect(() => {
        async function fetchChannels() {
            setLoading(true)
            const { data: company } = await supabase
                .from('companies')
                .select('id')
                .eq('company_id', params.companyId)
                .single()

            if (company) {
                const { data: channelsData } = await supabase
                    .from('channels')
                    .select('*')
                    .eq('company_id', company.id)

                setChannels(channelsData || [])
                if (channelsData && channelsData.length > 0) {
                    setActiveChannel(channelsData[0])
                }
            }
            setLoading(false)
        }
        fetchChannels()
    }, [params.companyId])

    useEffect(() => {
        if (!activeChannel) return

        async function fetchMessages() {
            const { data } = await supabase
                .from('messages')
                .select('*, profiles(username, avatar_url)')
                .eq('channel_id', activeChannel?.id)
                .order('created_at', { ascending: true })

            setMessages(data || [])
            setTimeout(() => scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight), 100)
        }

        fetchMessages()

        const channel = supabase
            .channel(`channel_${activeChannel.id}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `channel_id=eq.${activeChannel.id}`
            }, (payload) => {
                // To get full profiles, we usually need to refetch or handle specially
                // For simplicity, we trigger a refetch or optimistic update
                fetchMessages()
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [activeChannel])

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newMessage.trim() || !activeChannel) return

        const { data: userData } = await supabase.auth.getUser()
        if (!userData.user) return

        const messageText = newMessage
        setNewMessage('') // Optimistic clear

        const { error } = await supabase
            .from('messages')
            .insert([{
                content: messageText,
                channel_id: activeChannel.id,
                user_id: userData.user.id
            }])

        if (error) {
            console.error('Error sending message:', error)
            setNewMessage(messageText) // Restore on error
        }
    }

    if (loading) return <div className={styles.loading}>Loading Messages...</div>

    return (
        <div className={styles.messagesRoot}>
            <div className={styles.channelHeader}>
                <h2># {activeChannel?.name || 'select-a-channel'}</h2>
                <span className={styles.memberCount}>14 members</span>
            </div>

            <div className={styles.messageArea} ref={scrollRef}>
                {messages.length === 0 ? (
                    <div className={styles.emptyPrompt}>
                        <h3>Welcome to #{activeChannel?.name}!</h3>
                        <p>This is the very beginning of the #{activeChannel?.name} channel.</p>
                    </div>
                ) : (
                    messages.map((msg) => (
                        <div key={msg.id} className={styles.messageItem}>
                            <div className={styles.avatar}>
                                {msg.profiles?.username?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <div className={styles.msgContent}>
                                <div className={styles.msgHeader}>
                                    <span className={styles.username}>{msg.profiles?.username || 'User'}</span>
                                    <span className={styles.timestamp}>
                                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <p className={styles.text}>{msg.content}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <form className={styles.inputArea} onSubmit={handleSendMessage}>
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder={`Message #${activeChannel?.name || '...'}`}
                />
            </form>
        </div>
    )
}
