// Tipos baseados na API de Portais de Notícias

export type PostStatus = 'DRAFT' | 'PUBLISHED';

export interface Post {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  content_html: string;
  status: PostStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  author_id: string;
  featured_media_id: string | null;
  sites?: Site[];
  categories?: Category[];
  author?: Author;
  featured_media?: Media;
}

export interface CreatePostInput {
  title: string;
  slug?: string;
  content_html: string;
  summary?: string;
  status: PostStatus;
  siteIds: string[];
  categoryIds: string[];
  featured_media_id?: string;
}

export interface UpdatePostInput {
  title?: string;
  slug?: string;
  content_html?: string;
  summary?: string;
  status?: PostStatus;
  siteIds?: string[];
  categoryIds?: string[];
  featured_media_id?: string;
}

export interface Site {
  id: string;
  name: string;
  domain: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Author {
  id: string;
  name: string;
  email: string;
}

export interface Media {
  id: string;
  url: string;
  file_key: string;
  filename: string;
  mime_type: string;
  size: number;
  created_at: string;
}

export interface PresignedUrlResponse {
  presignedUrl: string;
  publicUrl: string;
}

export interface ApiConfig {
  baseUrl: string;
  authToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}
