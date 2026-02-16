export type UserRole = "customer" | "admin"

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  company: string | null
  phone: string | null
  created_at: string
}

export type Platform = "instagram" | "twitter" | "facebook" | "youtube" | "tiktok" | "linkedin"

export interface SocialAccount {
  id: number
  user_id: number
  platform: Platform
  username: string
  followers_count: number
  following_count: number
  posts_count: number
  engagement_rate: string
  created_at: string
  updated_at: string
}

export type RequestType =
  | "shoot"
  | "post"
  | "story"
  | "reel"
  | "general_support"

export type RequestStatus = "pending" | "in_progress" | "completed" | "rejected"

export interface ServiceRequest {
  id: number
  user_id: number
  type: RequestType
  title: string
  description: string
  platform: Platform | null
  status: RequestStatus
  admin_notes: string | null
  created_at: string
  updated_at: string
  user_name?: string
  user_email?: string
}

export interface ContentPlan {
  id: number
  user_id: number
  social_account_id: number
  title: string
  content_type: "story" | "post" | "reel" | "video" | "tweet" | "article"
  scheduled_at: string
  description: string | null
  status: "draft" | "scheduled" | "published" | "cancelled"
  created_at: string
  platform?: Platform
  username?: string
}

export interface SocialStatsHistory {
  id: number
  social_account_id: number
  followers_count: number
  following_count: number
  posts_count: number
  engagement_rate: string
  recorded_at: string
}

export const PLATFORM_LABELS: Record<Platform, string> = {
  instagram: "Instagram",
  twitter: "Twitter / X",
  facebook: "Facebook",
  youtube: "YouTube",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
}

export const REQUEST_TYPE_LABELS: Record<RequestType, string> = {
  shoot: "Çekim",
  post: "Gönderi",
  story: "Hikaye",
  reel: "Reel",
  general_support: "Genel Destek",
}

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Beklemede",
  in_progress: "Devam Ediyor",
  completed: "Tamamlandi",
  rejected: "Reddedildi",
}

export const CONTENT_TYPE_LABELS: Record<ContentPlan["content_type"], string> = {
  story: "Hikaye",
  post: "Gonderi",
  reel: "Reel",
  video: "Video",
  tweet: "Tweet",
  article: "Makale",
}

export interface Design {
  id: number
  user_id: number
  title: string
  description: string | null
  image_url: string
  status: "pending" | "approved" | "revision_requested" | "rejected"
  admin_notes: string | null
  user_notes: string | null
  created_at: string
  user_name?: string
}

export const DESIGN_STATUS_LABELS: Record<Design["status"], string> = {
  pending: "Beklemede",
  approved: "Onaylandı",
  revision_requested: "Revize İstendi",
  rejected: "Reddedildi",
}

export const DESIGN_STATUS_COLORS: Record<Design["status"], string> = {
  pending: "bg-yellow-500/10 text-yellow-500",
  approved: "bg-green-500/10 text-green-500",
  revision_requested: "bg-orange-500/10 text-orange-500",
  rejected: "bg-red-500/10 text-red-500",
}
