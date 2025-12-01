import Link from 'next/link';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { User, Calendar, BookOpen, Heart, MessageCircle } from 'lucide-react';

interface UserProfile {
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
}

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  readTime: number | null;
  publishedAt: Date | null;
  tags: Array<{
    tag: {
      id: string;
      name: string;
      slug: string;
    };
  }>;
  _count: {
    likes: number;
    comments: number;
  };
}

async function getUserProfile(username: string): Promise<UserProfile | null> {
  try {
    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        avatar: true,
        bio: true,
        createdAt: true,
        _count: {
          select: {
            articles: {
              where: { status: 'PUBLISHED' }
            },
            followers: true,
            following: true,
          }
        }
      }
    });

    return user;
  } catch (error) {
    console.error('Failed to fetch user profile:', error);
    return null;
  }
}

async function getUserArticles(userId: string): Promise<Article[]> {
  try {
    const articles = await prisma.article.findMany({
      where: {
        authorId: userId,
        status: 'PUBLISHED'
      },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImage: true,
        readTime: true,
        publishedAt: true,
        tags: {
          include: {
            tag: true
          }
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          }
        }
      },
      orderBy: {
        publishedAt: 'desc'
      },
      take: 10
    });

    return articles;
  } catch (error) {
    console.error('Failed to fetch user articles:', error);
    return [];
  }
}

function formatDate(date: Date | null): string {
  if (!date) return '';
  return formatDistanceToNow(date, {
    addSuffix: true,
    locale: zhCN
  });
}

function formatJoinDate(date: Date): string {
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long'
  });
}

export default async function UserProfilePage({
  params
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params;
  const user = await getUserProfile(username);

  if (!user) {
    notFound();
  }

  const articles = await getUserArticles(user.id);
  const isOwnProfile = false; // This would be determined by auth context in a real app

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Profile Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-6 md:space-y-0">
            {/* User Info */}
            <div className="flex items-center space-x-6">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name || user.username}
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <div className="w-24 h-24 bg-gray-300 rounded-full flex items-center justify-center">
                  <User className="w-12 h-12 text-gray-600" />
                </div>
              )}

              <div className="space-y-2">
                <h1 className="text-3xl font-bold text-gray-900">
                  {user.name || user.username}
                </h1>
                <p className="text-gray-600">@{user.username}</p>

                {user.bio && (
                  <p className="text-gray-700 max-w-2xl">{user.bio}</p>
                )}

                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>加入于 {formatJoinDate(user.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center space-x-8">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{user._count.articles}</p>
                <p className="text-sm text-gray-600">文章</p>
              </div>

              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{user._count.followers}</p>
                <p className="text-sm text-gray-600">关注者</p>
              </div>

              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{user._count.following}</p>
                <p className="text-sm text-gray-600">正在关注</p>
              </div>

              {!isOwnProfile && (
                <button className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                  关注
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex space-x-8">
            <button className="py-4 px-1 border-b-2 border-green-500 text-green-600 font-medium text-sm">
              文章
            </button>
            <button className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 font-medium text-sm">
              关于
            </button>
          </nav>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.map((article) => (
            <article key={article.id} className="group cursor-pointer">
              <Link href={`/articles/${article.slug}`}>
                <div className="space-y-4">
                  {/* Article Image */}
                  {article.coverImage ? (
                    <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
                      <img
                        src={article.coverImage}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : (
                    <div className="aspect-video bg-gradient-to-br from-green-100 to-blue-100 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <svg className="w-12 h-12 text-green-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        <p className="text-gray-500 text-sm">暂无封面图片</p>
                      </div>
                    </div>
                  )}

                  {/* Article Content */}
                  <div className="space-y-3">
                    {/* Title */}
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-green-500 transition-colors line-clamp-2">
                      {article.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-gray-600 line-clamp-3">
                      {article.excerpt || '暂无摘要'}
                    </p>

                    {/* Tags */}
                    {article.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {article.tags.slice(0, 3).map(({ tag }) => (
                          <span
                            key={tag.id}
                            className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                          >
                            {tag.name}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Stats */}
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(article.publishedAt)}</span>
                      </div>
                      {article.readTime && (
                        <>
                          <span>·</span>
                          <span>{article.readTime} 分钟阅读</span>
                        </>
                      )}
                      <div className="flex items-center space-x-1">
                        <Heart className="w-4 h-4" />
                        <span>{article._count.likes}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageCircle className="w-4 h-4" />
                        <span>{article._count.comments}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>

        {articles.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-500 mb-2">暂无文章</h3>
            <p className="text-gray-400">{user.name || user.username} 还没有发布任何文章</p>
          </div>
        )}
      </div>
    </div>
  );
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params;
  const user = await getUserProfile(username);

  if (!user) {
    return {
      title: '用户未找到',
      description: '用户不存在'
    };
  }

  return {
    title: `${user.name || user.username} (@${user.username}) - MediumClone`,
    description: user.bio || `${user.name || user.username} 的个人主页，查看他们的文章和动态。`,
    openGraph: {
      title: `${user.name || user.username} (@${user.username})`,
      description: user.bio || `${user.name || user.username} 的个人主页`,
      type: 'profile',
      images: user.avatar ? [user.avatar] : []
    }
  };
}