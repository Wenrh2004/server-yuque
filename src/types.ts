// Define types for Yuque API

// User type
export interface User {
  id: number;
  type: string;
  login: string;
  name: string;
  description: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

// Team type
export interface Group {
  id: number;
  type: string;
  login: string;
  name: string;
  description: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

// Knowledge base type
export interface Repo {
  id: number;
  type: string;
  slug: string;
  name: string;
  user_id: number;
  description: string;
  created_at: string;
  updated_at: string;
  public: number;
  likes_count: number;
  watches_count: number;
  user: User;
}

// Document type
export interface Doc {
  id: number;
  slug: string;
  title: string;
  description: string;
  user_id: number;
  book_id: number;
  format: string;
  public: number;
  status: number;
  view_status: number;
  read_status: number;
  likes_count: number;
  comments_count: number;
  content_updated_at: string;
  created_at: string;
  updated_at: string;
  published_at: string;
  word_count: number;
  user: User;
  book: Repo;
  body?: string;
  body_html?: string;
  body_lake?: string;
}

// Document version history type
export interface DocVersion {
  id: number;
  doc_id: number;
  parent_id: number;
  user_id: number;
  action: string;
  content_updated_at: string;
  created_at: string;
  updated_at: string;
  draft_version: number;
  user: User;
}

// API response type
export interface ApiResponse<T> {
  data: T;
  meta?: {
    total?: number;
    count?: number;
    limit?: number;
    offset?: number;
  };
}
