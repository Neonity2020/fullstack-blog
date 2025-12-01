// Types are defined independently since we're using a custom Prisma client path

// Base types that match your Prisma schema
export interface User {
  id: string;
  username: string;
  name: string | null;
  email: string;
  password: string;
  avatar: string | null;
  bio: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  readTime: number | null;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  publishedAt: Date | null;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  createdAt: Date;
}

export interface ArticleTag {
  id: string;
  articleId: string;
  tagId: string;
  createdAt: Date;
}

// JWT Token Payload
export interface JWTPayload {
  userId: string;
  username: string;
  role?: string;
  iat?: number;
  exp?: number;
}

// Article Query Parameters
export interface ArticleQueryParams {
  page?: number;
  limit?: number;
  tag?: string;
  author?: string;
  search?: string;
  status?: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
}

// Article Creation/Update Payload
export interface CreateArticlePayload {
  title: string;
  content: string;
  excerpt?: string;
  coverImage?: string;
  tags?: string[];
  status?: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
}

// Formatted Article Response
export interface FormattedArticle extends Article {
  author: {
    id: string;
    username: string;
    name: string | null;
    avatar: string | null;
  };
  tags: Tag[];
  likesCount: number;
  commentsCount: number;
}

// Article with Relations
export interface ArticleWithRelations extends Article {
  author: {
    id: string;
    username: string;
    name: string | null;
    avatar: string | null;
    bio: string | null;
  };
  tags: Array<{
    id: string;
    createdAt: Date;
    articleId: string;
    tagId: string;
    tag: Tag;
  }>;
  _count: {
    likes: number;
    comments: number;
  };
}

// Pagination Response
export interface PaginationResponse {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// API Response Types
export interface ArticlesResponse {
  articles: FormattedArticle[];
  pagination: PaginationResponse;
}

export interface ArticleResponse {
  article: FormattedArticle;
}

export interface ErrorResponse {
  error: string;
}

// User Profile Response
export interface UserProfileResponse {
  user: {
    id: string;
    username: string;
    name: string | null;
    email: string | null;
    avatar: string | null;
    bio: string | null;
    createdAt: Date;
    _count: {
      articles: number;
      followers: number;
      following: number;
    };
  };
  popularArticles: FormattedArticle[];
}

// Article List Response (for user profile)
export interface UserArticlesResponse {
  articles: FormattedArticle[];
  pagination: PaginationResponse;
}