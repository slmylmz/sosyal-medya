"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Send, Loader2, MessageCircle } from "lucide-react"
import { toast } from "sonner"

interface Message {
    id: number
    sender_id: number
    receiver_id: number
    sender_name: string
    sender_role: string
    content: string
    is_read: number
    created_at: string
}

export default function ChatPage() {
    const [messages, setMessages] = useState<Message[]>([])
    const [loading, setLoading] = useState(true)
    const [content, setContent] = useState("")
    const [sending, setSending] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const fetchMessages = useCallback(async () => {
        try {
            const res = await fetch("/api/messages")
            const data = await res.json()
            setMessages(data.messages || [])
        } catch {
            // silent
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { fetchMessages() }, [fetchMessages])

    // Poll for new messages every 5 seconds
    useEffect(() => {
        const interval = setInterval(fetchMessages, 5000)
        return () => clearInterval(interval)
    }, [fetchMessages])

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!content.trim()) return
        setSending(true)
        try {
            const res = await fetch("/api/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: content.trim() }),
            })
            if (res.ok) {
                setContent("")
                fetchMessages()
            } else {
                toast.error("Mesaj gönderilemedi")
            }
        } catch {
            toast.error("Hata oluştu")
        } finally {
            setSending(false)
        }
    }

    return (
        <div className="flex flex-col h-[calc(100vh-2rem)] max-h-[calc(100vh-2rem)]">
            <div className="mb-4">
                <h1 className="text-2xl font-bold text-foreground">Mesajlar</h1>
                <p className="text-sm text-muted-foreground">Yöneticinizle iletişime geçin</p>
            </div>

            <div className="flex-1 rounded-xl border border-border bg-card overflow-hidden flex flex-col">
                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {loading ? (
                        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                    ) : messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                            <MessageCircle className="h-12 w-12 text-muted-foreground/30" />
                            <p className="text-muted-foreground">Henüz mesaj yok. Bir mesaj gönderin!</p>
                        </div>
                    ) : (
                        messages.map((msg) => {
                            const isMe = msg.sender_role === "customer"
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
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <form onSubmit={handleSend} className="border-t border-border p-3 flex gap-2 bg-muted/20">
                    <input
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Mesajınızı yazın..."
                        className="flex-1 rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                    <button type="submit" disabled={sending || !content.trim()} className="rounded-lg bg-primary px-4 py-2.5 text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </button>
                </form>
            </div>
        </div>
    )
}
