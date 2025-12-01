import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import prisma from '@/lib/prisma';
import { getArticlesSafe } from '@/lib/db-fallback';

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  readTime: number | null;
  publishedAt: Date | null;
  createdAt: Date;
  author: {
    id: string;
    username: string;
    name: string | null;
    avatar: string | null;
  };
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

async function getLatestArticles(limit: number = 10): Promise<Article[]> {
  try {
    // 首先尝试使用 Prisma 直接查询数据库
    const articles = await prisma.article.findMany({
      where: {
        status: 'PUBLISHED'
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          }
        },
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
      orderBy: { publishedAt: 'desc' },
      take: limit
    });

    // 如果数据库中有文章，返回查询结果
    if (articles.length > 0) {
      console.log(`Found ${articles.length} articles in database for posts page`);
      return articles;
    }

    // 如果数据库中没有文章，使用回退数据
    console.log(`No articles found in database, using fallback data for posts page`);
    const fallbackResult = await getArticlesSafe(1, limit);
    return fallbackResult.articles;

  } catch (error) {
    console.error('Database query failed for posts page, using fallback:', error);
    // 如果数据库查询失败，使用回退数据
    const fallbackResult = await getArticlesSafe(1, limit);
    return fallbackResult.articles;
  }
}

function formatDate(date: Date | null): string {
  if (!date) return '';
  return formatDistanceToNow(date, {
    addSuffix: true,
    locale: zhCN
  });
}

export default async function Posts() {
  let articles: Article[] = [];

  try {
    articles = await getLatestArticles(10);
  } catch (error) {
    console.error('Error loading posts:', error);
    // 如果获取文章失败，使用空数组
    articles = [];
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            最新文章
          </h1>
          <p className="text-lg text-gray-600">
            发现来自社区创作者的精彩文章
          </p>
        </div>

        {/* Articles List */}
        {articles.length > 0 ? (
          <div className="space-y-8">
            {articles.map((article) => (
              <article key={article.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <Link href={`/articles/${article.slug}`}>
                  <div className="space-y-4">
                    {/* Article Header */}
                    <div className="flex items-center space-x-3">
                      {article.author.avatar ? (
                        <img
                          src={article.author.avatar}
                          alt={article.author.name || article.author.username}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                          <span className="text-gray-600 text-sm font-medium">
                            {(article.author.name || article.author.username).charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {article.author.name || article.author.username}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDate(article.publishedAt)}
                          {article.readTime && ` · ${article.readTime}分钟阅读`}
                        </p>
                      </div>
                    </div>

                    {/* Article Content */}
                    <div className="space-y-3">
                      <h2 className="text-2xl font-bold text-gray-900 hover:text-green-500 transition-colors">
                        {article.title}
                      </h2>
                      <p className="text-gray-600 leading-relaxed">
                        {article.excerpt || '暂无摘要'}
                      </p>
                    </div>

                    {/* Article Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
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
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                          <span>{article._count.likes}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                          <span>{article._count.comments}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <h3 className="text-xl font-medium text-gray-500 mb-2">暂无文章</h3>
            <p className="text-gray-400">还没有发布的文章，快来写第一篇吧！</p>
            <Link
              href="/write"
              className="inline-block mt-4 bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-full font-medium transition-colors"
            >
              开始写作
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}