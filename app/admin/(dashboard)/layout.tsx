import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { AdminSidebar } from "@/components/admin-sidebar"

export default async function AdminDashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await getSession()

    if (!session) {
        redirect("/admin/login")
    }

    if (session.role !== "admin") {
        redirect("/dashboard")
    }

    return (
        <div className="flex h-screen overflow-hidden bg-background">
            <AdminSidebar adminName={session.name} adminEmail={session.email} />
            <main className="flex-1 overflow-y-auto p-6 lg:p-8">{children}</main>
        </div>
    )
}
