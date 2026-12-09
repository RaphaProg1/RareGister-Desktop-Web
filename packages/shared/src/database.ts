// Supabase `Database` type for `createClient<Database>()`.
// Mirrors the generated client the mobile app uses: the public schema's table
// rows plus client insert/update payloads. RPC functions are intentionally left
// untyped — see RPC_NAMES in ./index.ts for the call signatures.

import type {
  AchievementAward,
  BoostRequest,
  BoostRequestInsert,
  CarEvent,
  CarEventInsert,
  Comment,
  CommentInsert,
  CommentLike,
  DirectMessage,
  DirectMessageInsert,
  Like,
  MonthlyHighlightSnapshot,
  Notification,
  Post,
  PostImage,
  PostImageInsert,
  PostInsert,
  PostUpdate,
  Profile,
  ProfileInsert,
  ProfileUpdate,
  Report,
  ReportInsert,
  SavedPost,
  Story,
  StoryInsert,
  StoryView,
} from './index';

type Relationships = readonly [] | undefined;

interface Table<Row, Insert, Update> {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: Relationships;
}

type FollowRow = { follower_id: string; following_id: string; created_at: string };
type FollowInsert = { follower_id: string; following_id: string };
type LikeInsert = { user_id: string; post_id: string };
type CommentLikeInsert = { comment_id: string; user_id: string };
type SavedPostInsert = { user_id: string; post_id: string };
type StoryViewInsert = { story_id: string; user_id: string };

interface PushSubscriptionRow {
  id: string;
  user_id: string;
  platform: string;
  device_token: string;
  enabled: boolean;
  created_at: string;
  updated_at: string;
}

export type Tables = {
  profiles: Table<Profile, ProfileInsert, ProfileUpdate>;
  posts: Table<Post, PostInsert, PostUpdate>;
  post_images: Table<PostImage, PostImageInsert, Partial<PostImage>>;
  likes: Table<Like, LikeInsert, Partial<Like>>;
  comments: Table<Comment, CommentInsert, Partial<Comment>>;
  comment_likes: Table<CommentLike, CommentLikeInsert, Partial<CommentLike>>;
  saved_posts: Table<SavedPost, SavedPostInsert, Partial<SavedPost>>;
  follows: Table<FollowRow, FollowInsert, never>;
  notifications: Table<Notification, Partial<Notification>, Partial<Notification>>;
  reports: Table<Report, ReportInsert, Partial<Report>>;
  direct_messages: Table<DirectMessage, DirectMessageInsert, Partial<DirectMessage>>;
  stories: Table<Story, StoryInsert, Partial<Story>>;
  story_views: Table<StoryView, StoryViewInsert, never>;
  car_events: Table<CarEvent, CarEventInsert, Partial<CarEvent>>;
  boost_requests: Table<BoostRequest, BoostRequestInsert, Partial<BoostRequest>>;
  achievement_awards: Table<AchievementAward, Partial<AchievementAward>, never>;
  monthly_highlights: Table<MonthlyHighlightSnapshot, Partial<MonthlyHighlightSnapshot>, never>;
  // Mobile push plumbing — the web/desktop clients never write these.
  push_subscriptions: Table<PushSubscriptionRow, never, never>;
};

export type TableNames = keyof Tables;

type Empty = { [_ in never]: never };

export interface PublicSchema {
  Tables: Tables;
  Views: Empty;
  Functions: Empty;
  Enums: Empty;
  CompositeTypes: Empty;
}

export interface Database {
  public: PublicSchema;
}

export type GenericRelation = unknown;
