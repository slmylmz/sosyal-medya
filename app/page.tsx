import Link from "next/link"
import { BarChart3, Users, Shield, TrendingUp, Zap, Globe } from "lucide-react"

function FeatureCard({ icon: Icon, title, desc }: { icon: React.ElementType; title: string; desc: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary/40">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-card-foreground">{title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{desc}</p>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between border-b border-border px-6 py-4 lg:px-12">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <BarChart3 className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold text-foreground">SosyalTakip</span>
        </div>
        <nav className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-md px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Giris Yap
          </Link>
          <Link
            href="/register"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Kayit Ol
          </Link>
        </nav>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="flex flex-col items-center gap-6 px-6 py-20 text-center lg:py-32">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
            <Zap className="h-3 w-3" />
            6 Platform Destegi
          </div>
          <h1 className="max-w-3xl text-balance text-4xl font-bold tracking-tight text-foreground lg:text-6xl">
            Sosyal Medya Hesaplarinizi
            <span className="text-primary"> Tek Yerden </span>
            Yonetin
          </h1>
          <p className="max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
            Instagram, Twitter/X, Facebook, YouTube, TikTok ve LinkedIn hesaplarinizi takip edin,
            icerik planlayin ve buyume stratejilerinizi yonetin.
          </p>
          <div className="flex items-center gap-3 pt-4">
            <Link
              href="/register"
              className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Ucretsiz Baslayin
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-border bg-card px-6 py-3 text-sm font-semibold text-card-foreground transition-colors hover:bg-secondary"
            >
              Giris Yap
            </Link>
          </div>
        </section>

        <section className="border-t border-border px-6 py-20 lg:px-12">
          <div className="mx-auto max-w-5xl">
            <h2 className="mb-12 text-center text-2xl font-bold text-foreground lg:text-3xl">
              Neden SosyalTakip?
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <FeatureCard
                icon={Globe}
                title="6 Platform Destegi"
                desc="Instagram, Twitter/X, Facebook, YouTube, TikTok ve LinkedIn hesaplarinizi tek panelden yonetin."
              />
              <FeatureCard
                icon={TrendingUp}
                title="Buyume Takibi"
                desc="Takipci, begeni ve etkilesim oranlarinizi grafiklerle takip edin ve trendleri analiz edin."
              />
              <FeatureCard
                icon={Users}
                title="Talep Yonetimi"
                desc="Takipci artirma, icerik uretimi ve raporlama taleplerinizi kolayca olusturun."
              />
              <FeatureCard
                icon={BarChart3}
                title="Icerik Planlama"
                desc="Hikaye, gonderi ve reel paylasimlari icin gelecek plani olusturun ve takip edin."
              />
              <FeatureCard
                icon={Shield}
                title="Guvenli Erisim"
                desc="Rol tabanli yetkilendirme ile musteri ve admin panelleri ayri yonetilir."
              />
              <FeatureCard
                icon={Zap}
                title="Hizli Destek"
                desc="Genel destek, raporlama ve icerik uretimi taleplerinize hizli geri donus alin."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-6 py-6 text-center text-sm text-muted-foreground">
        SosyalTakip - Sosyal Medya Yonetim Paneli
      </footer>
    </div>
  )
}
