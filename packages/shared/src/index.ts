// Shared RareGister data types, mirroring the Supabase schema
// (migrations 001–022 from the mobile repo). These are plain row/input
// shapes shared by the desktop (Tauri) and web (Next.js) apps.

export const CATEGORIES = [
  'Classico',
  'Esportivo',
  'Supercarro',
  'Hipercarro',
  'JDM',
  'Muscle',
  'Luxo',
  'Modificado',
  'Off-road',
  'Prototipo',
  'Outro',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const RARITIES = ['Comum', 'Incomum', 'Raro', 'Muito raro', 'Lendario'] as const;
export type Rarity = (typeof RARITIES)[number];

export const POST_STATUSES = ['active', 'deleted'] as const;
export type PostStatus = (typeof POST_STATUSES)[number];

export const MEDIA_TYPES = ['image', 'video'] as const;
export type MediaType = (typeof MEDIA_TYPES)[number];

export const NOTIFICATION_TYPES = [
  'like',
  'comment',
  'follow',
  'message',
  'achievement',
  'event',
  'boost',
  'system',
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const REPORT_STATUSES = ['open', 'reviewed', 'dismissed'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const EVENT_STATUSES = ['active', 'cancelled'] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export const EVENT_SCHEDULE_TYPES = ['once', 'weekly', 'range'] as const;
export type EventScheduleType = (typeof EVENT_SCHEDULE_TYPES)[number];

export const BOOST_STATUSES = ['active', 'pending_payment', 'expired', 'rejected'] as const;
export type BoostStatus = (typeof BOOST_STATUSES)[number];

export const BOOST_CATEGORIES = [
  'Consórcio',
  'Concessionária',
  'Autopeças',
  'Mecânica',
  'Estética automotiva',
  'Evento',
  'Outro',
] as const;
export type BoostCategory = (typeof BOOST_CATEGORIES)[number];

export const BOOST_PLAN_AMOUNTS = [0, 25, 50, 100, 200] as const;
export type BoostPlanAmount = (typeof BOOST_PLAN_AMOUNTS)[number];

export const ACHIEVEMENT_CATEGORIES = [
  'top_spotter',
  'top_liked',
  'top_commenter',
  'community_builder',
] as const;
export type AchievementCategory = (typeof ACHIEVEMENT_CATEGORIES)[number];

export const ACHIEVEMENT_PERIODS = ['weekly', 'monthly'] as const;
export type AchievementPeriod = (typeof ACHIEVEMENT_PERIODS)[number];

export const ATTACHMENT_KINDS = ['image', 'video', 'file'] as const;
export type AttachmentKind = (typeof ATTACHMENT_KINDS)[number];

// ---------------------------------------------------------------------------
// Table rows
// ---------------------------------------------------------------------------

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  city: string | null;
  state: string | null;
  level: number;
  xp: number;
  posts_count: number;
  followers_count: number;
  following_count: number;
  spots_count: number;
  is_admin: boolean;
  is_verified: boolean;
  is_founder: boolean;
  is_collaborator: boolean;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  user_id: string;
  make: string;
  model: string;
  year: number;
  category: Category;
  rarity: Rarity;
  description: string | null;
  city: string | null;
  state: string | null;
  latitude: number | null;
  longitude: number | null;
  status: PostStatus;
  is_for_sale: boolean;
  sale_phone: string | null;
  is_sold: boolean;
  sighted_at: string;
  likes_count: number;
  comments_count: number;
  saves_count: number;
  created_at: string;
  updated_at: string;
}

export interface PostImage {
  id: string;
  post_id: string;
  user_id: string;
  path: string;
  url: string;
  position: number;
  media_type: MediaType;
  created_at: string;
}

export interface Like {
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Comment {
  id: string;
  user_id: string;
  post_id: string;
  parent_comment_id: string | null;
  is_pinned: boolean;
  pinned_at: string | null;
  likes_count: number;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface CommentLike {
  comment_id: string;
  user_id: string;
  created_at: string;
}

export interface SavedPost {
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Follow {
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  actor_id: string | null;
  type: NotificationType;
  title: string;
  body: string;
  related_post_id: string | null;
  related_user_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface Report {
  id: string;
  user_id: string;
  post_id: string;
  reason: string;
  status: ReportStatus;
  created_at: string;
}

export interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  body: string | null;
  is_read: boolean;
  created_at: string;
  attachment_path: string | null;
  attachment_name: string | null;
  attachment_mime_type: string | null;
  attachment_size_bytes: number | null;
  attachment_kind: AttachmentKind | null;
}

export interface Story {
  id: string;
  user_id: string;
  image_url: string;
  image_path: string;
  caption: string | null;
  media_type: MediaType;
  created_at: string;
  expires_at: string;
}

export interface StoryView {
  story_id: string;
  user_id: string;
  viewed_at: string;
}

export interface CarEvent {
  id: string;
  user_id: string;
  title: string;
  description: string;
  city: string;
  state: string;
  address_hint: string | null;
  schedule_type: EventScheduleType;
  starts_at: string;
  ends_at: string | null;
  recurrence_note: string | null;
  signup_url: string | null;
  whatsapp_url: string | null;
  status: EventStatus;
  created_at: string;
  updated_at: string;
}

export interface BoostRequest {
  id: string;
  user_id: string;
  post_id: string | null;
  business_name: string;
  category: BoostCategory;
  title: string;
  body: string;
  media_url: string | null;
  media_type: MediaType;
  target_url: string;
  cta_label: string;
  impressions_count: number;
  clicks_count: number;
  plan_amount: BoostPlanAmount;
  visibility_weight: number;
  status: BoostStatus;
  starts_at: string;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export interface AchievementAward {
  id: string;
  user_id: string;
  period_type: AchievementPeriod;
  period_start: string;
  category: AchievementCategory;
  rank: number;
  label: string;
  xp_reward: number;
  created_at: string;
}

export interface MonthlyHighlightSnapshot {
  id: string;
  month_start: string;
  post_id: string;
  rank: number;
  likes_count: number;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Insert / update payloads (client-side writes only; RLS enforces the rest)
// ---------------------------------------------------------------------------

export interface ProfileInsert {
  id: string;
  username: string;
  display_name?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
  city?: string | null;
  state?: string | null;
}

export interface ProfileUpdate {
  username?: string;
  display_name?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
  city?: string | null;
  state?: string | null;
}

export interface PostInsert {
  user_id: string;
  make: string;
  model: string;
  year: number;
  category: Category;
  rarity: Rarity;
  description?: string | null;
  city?: string | null;
  state?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  is_for_sale?: boolean;
  sale_phone?: string | null;
  is_sold?: boolean;
  sighted_at?: string;
}

export interface PostUpdate {
  make?: string;
  model?: string;
  year?: number;
  category?: Category;
  rarity?: Rarity;
  description?: string | null;
  city?: string | null;
  state?: string | null;
  status?: PostStatus;
  is_for_sale?: boolean;
  sale_phone?: string | null;
  is_sold?: boolean;
}

export interface PostImageInsert {
  post_id: string;
  user_id: string;
  path: string;
  url: string;
  position: number;
  media_type?: MediaType;
}

export interface CommentInsert {
  user_id: string;
  post_id: string;
  body: string;
  parent_comment_id?: string | null;
}

export interface DirectMessageInsert {
  sender_id: string;
  receiver_id: string;
  body?: string | null;
  attachment_path?: string | null;
  attachment_name?: string | null;
  attachment_mime_type?: string | null;
  attachment_size_bytes?: number | null;
  attachment_kind?: AttachmentKind | null;
}

export interface StoryInsert {
  user_id: string;
  image_url: string;
  image_path: string;
  caption?: string | null;
  media_type?: MediaType;
}

export interface ReportInsert {
  user_id: string;
  post_id: string;
  reason: string;
}

export interface CarEventInsert {
  user_id: string;
  title: string;
  description?: string | null;
  city: string;
  state: string;
  address_hint?: string | null;
  schedule_type?: EventScheduleType;
  starts_at: string;
  ends_at?: string | null;
  recurrence_note?: string | null;
  signup_url?: string | null;
  whatsapp_url?: string | null;
}

export interface BoostRequestInsert {
  user_id: string;
  post_id?: string | null;
  business_name: string;
  category: BoostCategory;
  title?: string;
  body?: string;
  media_url?: string | null;
  media_type?: MediaType;
  target_url?: string;
  cta_label?: string;
}

// ---------------------------------------------------------------------------
// Storage (buckets, path conventions and client RPC names)
// ---------------------------------------------------------------------------

export const BUCKETS = {
  avatars: 'avatars',
  postImages: 'post-images',
  stories: 'stories',
  messageFiles: 'message-files',
} as const;

export function avatarStoragePath(userId: string, filename: string): string {
  return `${userId}/avatar-${filename}`;
}

export function postImageStoragePath(userId: string, postId: string, filename: string): string {
  return `${userId}/posts/${postId}/${filename}`;
}

export function storyStoragePath(userId: string, filename: string): string {
  return `${userId}/${filename}`;
}

// DM attachments live under the sender's folder: SENDER/dm/RECEIVER/FILE
export function dmAttachmentStoragePath(senderId: string, receiverId: string, filename: string): string {
  return `${senderId}/dm/${receiverId}/${filename}`;
}

export const RPC_NAMES = {
  deleteOwnPost: 'delete_own_post',
  markDirectThreadRead: 'mark_direct_thread_read',
  setCommentPinned: 'set_comment_pinned',
} as const;

export type RpcFunctionName = (typeof RPC_NAMES)[keyof typeof RPC_NAMES];
