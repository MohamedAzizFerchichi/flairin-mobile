export interface Profile {
  id: string;
  user_id: string;
  role: string;
  display_name: string | null;
  username: string | null;
  bio: string | null;
  profile_image_url: string | null;
  background_image_url: string | null;
  social_instagram: string | null;
  social_youtube: string | null;
  social_twitter: string | null;
  social_tiktok: string | null;
  main_social_account: 'facebook' | 'instagram' | 'tiktok' | null;
}

export interface ContentWithCreator {
  id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  creator_user_id: string;
  creator_name: string;
  creator_username: string | null;
  creator_avatar: string | null;
  like_count: number;
  view_count: number;
  created_at: string;
  content_images?: ContentImage[];
}

export interface ContentImage {
  id: string;
  image_url: string;
  display_order: number;
  product_title?: string | null;
  product_url?: string | null;
}

export interface CreatorContent {
  id: string;
  title: string;
  video_url: string | null;
  like_count: number;
  view_count: number;
  created_at: string;
  content_images: ContentImage[];
}
