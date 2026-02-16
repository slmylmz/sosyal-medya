import type { Platform } from "@/lib/types"

const PLATFORM_COLORS: Record<Platform, string> = {
  instagram: "bg-gradient-to-br from-purple-500 to-pink-500",
  twitter: "bg-neutral-900 dark:bg-neutral-200",
  facebook: "bg-blue-600",
  youtube: "bg-red-600",
  tiktok: "bg-neutral-900 dark:bg-neutral-200",
  linkedin: "bg-blue-700",
}

const PLATFORM_TEXT_COLORS: Record<Platform, string> = {
  instagram: "text-white",
  twitter: "text-white dark:text-neutral-900",
  facebook: "text-white",
  youtube: "text-white",
  tiktok: "text-white dark:text-neutral-900",
  linkedin: "text-white",
}

const PLATFORM_INITIALS: Record<Platform, string> = {
  instagram: "IG",
  twitter: "X",
  facebook: "FB",
  youtube: "YT",
  tiktok: "TT",
  linkedin: "LI",
}

export function PlatformIcon({ platform, size = "md" }: { platform: Platform; size?: "sm" | "md" | "lg" }) {
  const sizeClasses = {
    sm: "h-6 w-6 text-[10px]",
    md: "h-8 w-8 text-xs",
    lg: "h-10 w-10 text-sm",
  }

  return (
    <div
      className={`flex items-center justify-center rounded-lg font-bold ${sizeClasses[size]} ${PLATFORM_COLORS[platform]} ${PLATFORM_TEXT_COLORS[platform]}`}
    >
      {PLATFORM_INITIALS[platform]}
    </div>
  )
}
