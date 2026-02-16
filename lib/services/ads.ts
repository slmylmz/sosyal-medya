import { db, sql } from "@/lib/db"

interface AdSpendData {
    platform: "facebook" | "instagram" | "google" | "tiktok" | "linkedin"
    campaign_name: string
    amount: number
    currency: string
    impressions: number
    clicks: number
    date: string
}

const CAMPAIGN_NAMES = [
    "Retargeting - Q1",
    "Brand Awareness - Spring",
    "Lead Gen - Form",
    "Website Traffic - Promo",
    "Catalog Sales - New Season",
    "App Installs",
]

export async function syncAdSpend(userId: number) {
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const mockData: AdSpendData[] = []
    const platforms = ["facebook", "instagram", "google", "linkedin"] as const
    const today = new Date()

    for (let i = 0; i < 7; i++) {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split("T")[0]

        platforms.forEach(platform => {
            if (Math.random() > 0.3) {
                const campaign = CAMPAIGN_NAMES[Math.floor(Math.random() * CAMPAIGN_NAMES.length)]
                const amount = Math.floor(Math.random() * 500) + 50
                const impressions = Math.floor(amount * (Math.random() * 20 + 10))
                const clicks = Math.floor(impressions * (Math.random() * 0.05 + 0.01))

                mockData.push({
                    platform,
                    campaign_name: campaign,
                    amount,
                    currency: "TRY",
                    impressions,
                    clicks,
                    date: dateStr
                })
            }
        })
    }

    if (mockData.length > 0) {
        const insert = db.prepare(`
            INSERT OR REPLACE INTO ad_spends 
            (user_id, platform, campaign_name, amount, currency, impressions, clicks, date, created_at)
            VALUES (@user_id, @platform, @campaign_name, @amount, @currency, @impressions, @clicks, @date, CURRENT_TIMESTAMP)
        `)

        const insertMany = db.transaction((data: AdSpendData[]) => {
            for (const row of data) {
                insert.run({ ...row, user_id: userId })
            }
        })

        insertMany(mockData)
    }

    return mockData
}
