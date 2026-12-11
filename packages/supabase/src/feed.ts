// Feed service shared by the desktop (Tauri) and web (Next.js) apps.
// Query shape and card rules mirror the mobile app's
// `post_repository.dart` + `post_card.dart` (read-only reference).

import { BUCKETS } from '@raregister/shared';
import { type SupabaseClient } from './client';

export const FEED_PAGE_SIZE = 12;
export const MAX_POST_IMAGES = 6;

export interface FeedPostImage {
  id: string;
  url: string;
  path: string;
  position: number;
  media_type: string;
}

export interface FeedPostProfile {
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  is_founder: boolean;
  is_collaborator: boolean;
}

export interface FeedPost {
  id: string;
  user_id: string;
  title: string;
  make: string;
  model: string;
  year: number | null;
  category: string;
  rarity: string;
  description: string | null;
  city: string | null;
  state: string | null;
  location: string;
  is_for_sale: boolean;
  is_sold: boolean;
  sighted_at: string | null;
  likes_count: number;
  comments_count: number;
  saves_count: number;
  created_at: string;
  updated_at: string;
  profile: FeedPostProfile | null;
  images: FeedPostImage[];
  is_liked: boolean;
  is_saved: boolean;
}

interface FeedPostRow {
  id: string;
  user_id: string;
  make: string;
  model: string;
  year: number | null;
  category: string;
  rarity: string;
  description: string | null;
  city: string | null;
  state: string | null;
  is_for_sale: boolean;
  is_sold: boolean;
  sighted_at: string | null;
  likes_count: number;
  comments_count: number;
  saves_count: number;
  created_at: string;
  updated_at: string;
  profile: Partial<FeedPostProfile> | null;
  post_images: Array<Partial<FeedPostImage>> | null;
  likes: Array<{ user_id?: string | null }> | null;
  saved_posts: Array<{ user_id?: string | null }> | null;
}

const POST_SELECT =
  '*, profile:profiles!posts_user_id_fkey(*), post_images(*), likes(user_id), saved_posts(user_id)';

function mapHighlightToCategory(highlight: string): string | null {
  if (highlight === 'Perto de você' || highlight === 'Eventos') return null;
  if (highlight === 'Clássicos') return 'Classico';
  if (highlight === 'Supercarros') return 'Supercarro';
  if (highlight === 'Modificados') return 'Modificado';
  return highlight;
}

function buildTitle(row: FeedPostRow): string {
  const base = `${row.make} ${row.model}`;
  return row.year == null ? base : `${base} ${row.year}`;
}

function buildLocation(row: FeedPostRow): string {
  return [row.city, row.state]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .join(', ');
}

function rowToFeedPost(row: FeedPostRow, viewerId: string | null): FeedPost {
  const images = (row.post_images ?? [])
    .map((img) => ({
      id: img.id ?? '',
      url: img.url ?? '',
      path: img.path ?? '',
      position: img.position ?? 0,
      media_type: img.media_type ?? 'image',
    }))
    .sort((a, b) => a.position - b.position)
    .slice(0, MAX_POST_IMAGES);

  return {
    id: row.id,
    user_id: row.user_id,
    title: buildTitle(row),
    make: row.make,
    model: row.model,
    year: row.year,
    category: row.category,
    rarity: row.rarity,
    description: row.description,
    city: row.city,
    state: row.state,
    location: buildLocation(row),
    is_for_sale: row.is_for_sale,
    is_sold: row.is_sold,
    sighted_at: row.sighted_at,
    likes_count: row.likes_count ?? 0,
    comments_count: row.comments_count ?? 0,
    saves_count: row.saves_count ?? 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
    profile: row.profile
      ? {
          username: row.profile.username ?? 'raregister',
          display_name: row.profile.display_name ?? null,
          avatar_url: row.profile.avatar_url ?? null,
          is_founder: row.profile.is_founder ?? false,
          is_collaborator: row.profile.is_collaborator ?? false,
        }
      : null,
    images,
    is_liked: viewerId != null && (row.likes ?? []).some((l) => l.user_id === viewerId),
    is_saved: viewerId != null && (row.saved_posts ?? []).some((s) => s.user_id === viewerId),
  };
}

/**
 * Loads one feed page (12 posts, newest first). `highlight` uses the mobile
 * highlight labels; only category highlights filter the query.
 */
export async function fetchFeed(
  client: SupabaseClient,
  options: { page: number; highlight?: string | null; viewerId?: string | null },
): Promise<FeedPost[]> {
  const { page, highlight, viewerId } = options;
  const from = page * FEED_PAGE_SIZE;
  const to = from + FEED_PAGE_SIZE - 1;

  let query = client
    .from('posts')
    .select(POST_SELECT, { count: 'exact' })
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .range(from, to);

  const category = highlight != null ? mapHighlightToCategory(highlight) : null;
  if (category) {
    query = query.eq('category', category);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => rowToFeedPost(row as unknown as FeedPostRow, viewerId ?? null));
}

/** Loads active posts by a set of ids (used for the "saved" view), newest first. */
export async function fetchPostsByIds(
  client: SupabaseClient,
  postIds: string[],
  viewerId?: string | null,
): Promise<FeedPost[]> {
  if (postIds.length === 0) return [];
  const { data, error } = await client
    .from('posts')
    .select(POST_SELECT)
    .eq('status', 'active')
    .in('id', postIds);
  if (error) throw new Error(error.message);
  return (data ?? [])
    .map((row) => rowToFeedPost(row as unknown as FeedPostRow, viewerId ?? null))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

/** Loads all active posts authored by a user (used for the profile view), newest first. */
export async function fetchUserPosts(
  client: SupabaseClient,
  userId: string,
  viewerId?: string | null,
): Promise<FeedPost[]> {
  const { data, error } = await client
    .from('posts')
    .select(POST_SELECT)
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => rowToFeedPost(row as unknown as FeedPostRow, viewerId ?? null));
}

/** Resolves a displayable URL for a post image (absolute URL or storage path). */
export function postImageUrl(client: SupabaseClient, image: FeedPostImage): string {
  if (/^(https?:|data:)/.test(image.url)) return image.url;
  const source = image.path || image.url;
  return client.storage.from(BUCKETS.postImages).getPublicUrl(source).data.publicUrl;
}

/** d/M/yyyy of sighted_at ?? created_at, in local time (mobile DateFormat rule). */
export function feedPostDate(post: Pick<FeedPost, 'sighted_at' | 'created_at'>): string {
  const d = new Date(post.sighted_at ?? post.created_at);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function categoryLabel(category: string): string {
  if (category === 'Classico') return 'Clássico';
  if (category === 'Prototipo') return 'Protótipo';
  return category;
}

export function rarityLabel(rarity: string): string {
  if (rarity === 'Lendario') return 'Lendário';
  return rarity;
}

export interface ToggleResult {
  liked?: boolean;
  saved?: boolean;
  likesCount: number;
  savesCount: number;
}

async function refreshCounts(
  client: SupabaseClient,
  postId: string,
): Promise<{ likesCount: number; savesCount: number }> {
  const { data, error } = await client
    .from('posts')
    .select('likes_count, saves_count')
    .eq('id', postId)
    .single<{ likes_count: number | null; saves_count: number | null }>();
  if (error) throw new Error(error.message);
  return { likesCount: data?.likes_count ?? 0, savesCount: data?.saves_count ?? 0 };
}

/** Inserts or deletes the viewer's like; returns the fresh counts. */
export async function toggleLike(
  client: SupabaseClient,
  post: Pick<FeedPost, 'id' | 'is_liked'>,
  userId: string,
): Promise<ToggleResult> {
  if (post.is_liked) {
    const { error } = await client
      .from('likes')
      .delete()
      .eq('post_id', post.id)
      .eq('user_id', userId);
    if (error) throw new Error(error.message);
    const counts = await refreshCounts(client, post.id);
    return { liked: false, ...counts };
  }
  const { error } = await (client.from('likes') as any).insert({ post_id: post.id, user_id: userId });
  if (error) throw new Error(error.message);
  const counts = await refreshCounts(client, post.id);
  return { liked: true, ...counts };
}

/** Inserts or deletes the viewer's save; returns the fresh counts. */
export async function toggleSave(
  client: SupabaseClient,
  post: Pick<FeedPost, 'id' | 'is_saved'>,
  userId: string,
): Promise<ToggleResult> {
  if (post.is_saved) {
    const { error } = await client
      .from('saved_posts')
      .delete()
      .eq('post_id', post.id)
      .eq('user_id', userId);
    if (error) throw new Error(error.message);
    const counts = await refreshCounts(client, post.id);
    return { saved: false, ...counts };
  }
  const { error } = await (client.from('saved_posts') as any).insert({ post_id: post.id, user_id: userId });
  if (error) throw new Error(error.message);
  const counts = await refreshCounts(client, post.id);
  return { saved: true, ...counts };
}
