"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Send, Loader2, MessageCircle, ArrowLeft, User } from "lucide-react"
import { toast } from "sonner"

interface Conversation {
    user_id: number
    full_name: string
    company_name: string
    email: string
    unread_count: number
    last_message: string
    last_message_at: string
}

interface Message {
    id: number
    sender_id: number
    sender_name: string
    sender_role: string
    content: string
    created_at: string
}

export default function AdminChatPage() {
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [messages, setMessages] = useState<Message[]>([])
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
    const [selectedUserName, setSelectedUserName] = useState("")
    const [loading, setLoading] = useState(true)
    const [content, setContent] = useState("")
    const [sending, setSending] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const fetchConversations = useCallback(async () => {
        try {
            const res = await fetch("/api/messages")
            const data = await res.json()
            setConversations(data.messages || [])
        } catch { } finally { setLoading(false) }
    }, [])

    const fetchMessages = useCallback(async (userId: number) => {
        try {
            const res = await fetch(`/api/messages?userId=${userId}`)
            const data = await res.json()
            setMessages(data.messages || [])
        } catch { }
    }, [])

    useEffect(() => { fetchConversations() }, [fetchConversations])

    useEffect(() => {
        if (selectedUserId) {
            const interval = setInterval(() => fetchMessages(selectedUserId), 5000)
            return () => clearInterval(interval)
        }
    }, [selectedUserId, fetchMessages])

    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages])

    const selectUser = (conv: Conversation) => {
        setSelectedUserId(conv.user_id)
        setSelectedUserName(conv.full_name)
        fetchMessages(conv.user_id)
    }

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!content.trim() || !selectedUserId) return
        setSending(true)
        try {
            const res = await fetch("/api/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: content.trim(), receiver_id: selectedUserId }),
            })
            if (res.ok) {
                setContent("")
                fetchMessages(selectedUserId)
            }
        } catch { toast.error("Hata oluştu") } finally { setSending(false) }
    }

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold text-foreground">Mesajlar</h1>
                <p className="text-sm text-muted-foreground">Müşterilerle iletişim</p>
            </div>

            <div className="flex rounded-xl border border-border bg-card overflow-hidden" style={{ height: "calc(100vh - 12rem)" }}>
                {/* Conversations List */}
                <div className={`w-80 border-r border-border overflow-y-auto shrink-0 ${selectedUserId ? "hidden md:block" : ""}`}>
                    {loading ? (
                        <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
                    ) : conversations.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center p-4">
                            <MessageCircle className="h-10 w-10 text-muted-foreground/30 mb-2" />
                            <p className="text-sm text-muted-foreground">Henüz mesaj yok</p>
                        </div>
                    ) : (
                        conversations.map(conv => (
                            <button key={conv.user_id} onClick={() => selectUser(conv)} className={`w-full text-left p-4 border-b border-border hover:bg-muted/50 transition-colors ${selectedUserId === conv.user_id ? "bg-muted/50" : ""}`}>
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 shrink-0">
                                        <User className="h-5 w-5 text-primary" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <p className="font-medium text-sm truncate">{conv.full_name}</p>
                                            {conv.unread_count > 0 && (
                                                <span className="bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shrink-0">{conv.unread_count}</span>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground truncate">{conv.last_message}</p>
                                    </div>
                                </div>
                            </button>
                        ))
                    )}
                </div>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col">
                    {!selectedUserId ? (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <MessageCircle className="h-14 w-14 text-muted-foreground/20 mb-3" />
                            <p className="text-muted-foreground">Bir konuşma seçin</p>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center gap-3 p-4 border-b border-border bg-muted/20">
                                <button onClick={() => { setSelectedUserId(null); fetchConversations() }} className="md:hidden rounded-lg p-1 hover:bg-muted"><ArrowLeft className="h-4 w-4" /></button>
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10"><User className="h-4 w-4 text-primary" /></div>
                                <span className="font-semibold text-sm">{selectedUserName}</span>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {messages.map(msg => {
                                    const isMe = msg.sender_role === "admin"
                                    return (
                                        <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                                            <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${isMe ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}>
                                                <p className="text-sm">{msg.content}</p>
                                                <p className={`text-[10px] mt-1 ${isMe ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                                                    {new Date(msg.created_at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            <form onSubmit={handleSend} className="border-t border-border p-3 flex gap-2 bg-muted/20">
                                <input value={content} onChange={e => setContent(e.target.value)} placeholder="Mesajınızı yazın..." className="flex-1 rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
                                <button type="submit" disabled={sending || !content.trim()} className="rounded-lg bg-primary px-4 py-2.5 text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
