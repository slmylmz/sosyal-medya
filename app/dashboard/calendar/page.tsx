"use client"

import { useState, useEffect, useCallback } from "react"
import { Calendar as CalendarIcon, Clock, CheckCircle, PenTool, Video, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface CalendarEvent {
    id: number
    title: string
    type: "content" | "meeting"
    date: string
    status: string
    details?: string
}

import { NewRequestModal } from "@/components/new-request-modal"

export default function CalendarPage() {
    const [events, setEvents] = useState<CalendarEvent[]>([])
    const [loading, setLoading] = useState(true)
    const [currentMonth, setCurrentMonth] = useState(new Date())

    // Context Menu and Modal State
    const [menuPos, setMenuPos] = useState<{ x: number, y: number } | null>(null)
    const [selectedDay, setSelectedDay] = useState<number | null>(null)
    const [showModal, setShowModal] = useState(false)

    const fetchEvents = useCallback(async () => {
        try {
            // Fetch content plans and meetings in parallel
            const [cpRes, mtRes] = await Promise.all([
                fetch("/api/content-plans"),
                fetch("/api/meetings"),
            ])
            const cpData = await cpRes.json()
            const mtData = await mtRes.json()

            const contentEvents: CalendarEvent[] = (cpData.plans || [])
                .filter((p: any) => p.scheduled_at && (p.status === "approved" || p.status === "published" || p.status === "scheduled"))
                .map((p: any) => ({
                    id: p.id,
                    title: p.title,
                    type: "content" as const,
                    date: p.scheduled_at,
                    status: p.status,
                    details: p.content_type,
                }))

            const meetingEvents: CalendarEvent[] = (mtData.meetings || [])
                .filter((m: any) => m.status === "approved" || m.status === "completed")
                .map((m: any) => ({
                    id: m.id + 10000,
                    title: m.title,
                    type: "meeting" as const,
                    date: m.meeting_date,
                    status: m.status,
                    details: `${m.duration} dk`,
                }))

            setEvents([...contentEvents, ...meetingEvents])
        } catch {
            toast.error("Takvim verileri yüklenemedi")
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { fetchEvents() }, [fetchEvents])

    // Close context menu on click outside
    useEffect(() => {
        const handleClick = () => setMenuPos(null)
        window.addEventListener('click', handleClick)
        return () => window.removeEventListener('click', handleClick)
    }, [])

    // Calendar grid helpers
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startOffset = (firstDay.getDay() + 6) % 7 // Monday start
    const daysInMonth = lastDay.getDate()

    const weeks: (number | null)[][] = []
    let currentWeek: (number | null)[] = []
    for (let i = 0; i < startOffset; i++) currentWeek.push(null)
    for (let d = 1; d <= daysInMonth; d++) {
        currentWeek.push(d)
        if (currentWeek.length === 7) { weeks.push(currentWeek); currentWeek = [] }
    }
    if (currentWeek.length > 0) {
        while (currentWeek.length < 7) currentWeek.push(null)
        weeks.push(currentWeek)
    }

    const getEventsForDay = (day: number) => {
        const dayStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
        return events.filter(e => e.date.startsWith(dayStr))
    }

    const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1))
    const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1))

    const MONTH_NAMES = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
    const DAY_NAMES = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"]

    const today = new Date()
    const isToday = (day: number) => day === today.getDate() && month === today.getMonth() && year === today.getFullYear()

    const handleContextMenu = (e: React.MouseEvent, day: number) => {
        e.preventDefault()
        setMenuPos({ x: e.clientX, y: e.clientY })
        setSelectedDay(day)
    }

    const onCreateRequest = () => {
        setShowModal(true)
        setMenuPos(null)
    }

    const formatDate = (day: number) => {
        return `${String(day).padStart(2, "0")}.${String(month + 1).padStart(2, "0")}.${year}`
    }

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold text-foreground">Takvim</h1>
                <p className="text-sm text-muted-foreground">Onaylanmış içerik planları ve toplantılarınız. Günlerin üzerine sağ tıklayarak yeni talep oluşturabilirsiniz.</p>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            ) : (
                <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden relative">
                    {/* Month Navigation */}
                    <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
                        <button onClick={prevMonth} className="rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors">&larr; Önceki</button>
                        <h2 className="text-lg font-bold text-foreground">{MONTH_NAMES[month]} {year}</h2>
                        <button onClick={nextMonth} className="rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors">Sonraki &rarr;</button>
                    </div>

                    {/* Day Headers */}
                    <div className="grid grid-cols-7 border-b border-border">
                        {DAY_NAMES.map(day => (
                            <div key={day} className="text-center text-xs font-semibold text-muted-foreground py-2.5 bg-muted/20">{day}</div>
                        ))}
                    </div>

                    {/* Calendar Grid */}
                    {weeks.map((week, wi) => (
                        <div key={wi} className="grid grid-cols-7 border-b border-border last:border-b-0">
                            {week.map((day, di) => {
                                const dayEvents = day ? getEventsForDay(day) : []
                                return (
                                    <div
                                        key={di}
                                        onContextMenu={(e) => day && handleContextMenu(e, day)}
                                        className={`min-h-[100px] p-1.5 border-r border-border last:border-r-0 transition-colors ${day ? "bg-card hover:bg-muted/30 cursor-default" : "bg-muted/10"} ${isToday(day || 0) ? "bg-primary/5" : ""}`}
                                    >
                                        {day && (
                                            <>
                                                <span className={`text-xs font-medium ${isToday(day) ? "bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center" : "text-muted-foreground"}`}>
                                                    {day}
                                                </span>
                                                <div className="mt-1 space-y-0.5">
                                                    {dayEvents.slice(0, 3).map(ev => (
                                                        <div key={ev.id} className={`text-[10px] px-1.5 py-0.5 rounded truncate ${ev.type === "content" ? "bg-blue-100/80 text-blue-700" : "bg-purple-100/80 text-purple-700"}`} title={ev.title}>
                                                            {ev.type === "content" ? "📝" : "📹"} {ev.title}
                                                        </div>
                                                    ))}
                                                    {dayEvents.length > 3 && (
                                                        <span className="text-[10px] text-muted-foreground">+{dayEvents.length - 3} daha</span>
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    ))}

                    {/* Context Menu */}
                    {menuPos && (
                        <div
                            className="fixed z-50 min-w-[160px] bg-card border border-border rounded-lg shadow-xl py-1 overflow-hidden"
                            style={{ top: menuPos.y, left: menuPos.x }}
                        >
                            <button
                                onClick={onCreateRequest}
                                className="w-full text-left px-4 py-2 text-sm hover:bg-muted transition-colors flex items-center gap-2"
                            >
                                <PenTool className="h-4 w-4 text-primary" />
                                İstek Oluştur
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Legend */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-blue-100 border border-blue-200" /> İçerik Planı</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-purple-100 border border-purple-200" /> Toplantı</span>
            </div>

            <NewRequestModal
                open={showModal}
                onClose={() => setShowModal(false)}
                onCreated={fetchEvents}
                initialData={{
                    description: selectedDay ? `Tarih: ${formatDate(selectedDay)}\n\n` : ""
                }}
            />
        </div>
    )
}
