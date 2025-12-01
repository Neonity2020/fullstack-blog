import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { getArticlesSafe } from '@/lib/db-fallback';
import prisma from "@/lib/prisma";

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

async function getArticles(page: number = 1, limit: number = 12): Promise<{
  articles: Article[];
  total: number;
  totalPages: number;
  currentPage: number;
}> {
  try {
    // 首先尝试使用 Prisma 直接查询数据库
    const skip = (page - 1) * limit;

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where: { status: 'PUBLISHED' },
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
        skip,
        take: limit
      }),
      prisma.article.count({ where: { status: 'PUBLISHED' } })
    ]);

    // 如果数据库中有数据，返回数据库查询结果
    if (total > 0) {
      console.log(`Found ${total} articles in database for page ${page}`);
      return {
        articles,
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: page
      };
    }

    // 如果数据库中没有数据，使用回退数据
    console.log(`No articles found in database, using fallback data for page ${page}`);
    return await getArticlesSafe(page, limit);

  } catch (error) {
    console.error('Database query failed, using fallback:', error);
    // 如果数据库查询失败，使用回退数据
    return await getArticlesSafe(page, limit);
  }
}

function formatDate(date: Date | null): string {
  if (!date) return '';
  return formatDistanceToNow(date, {
    addSuffix: true,
    locale: zhCN
  });
}

export default async function ArticlesPage({
  searchParams
}: {
  searchParams: Promise<{ page?: string }>
}) {
  let articles: Article[] = [];
  let total = 0;
  let totalPages = 0;
  let page = 1;

  try {
    const params = await searchParams;
    const currentPage = Number(params.page) || 1;
    const result = await getArticles(currentPage);

    articles = result.articles;
    total = result.total;
    totalPages = result.totalPages;
    page = result.currentPage;
  } catch (error) {
    console.error('Error loading articles page:', error);
    // 如果页面加载失败，显示空状态而不是抛出错误
    // 错误边界会处理更严重的错误
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">所有文章</h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              发现来自社区创作者的精彩文章，涵盖技术、生活、设计等多个领域。
            </p>
          </div>
        </div>
      </div>

      {/* Articles Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {articles.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mb-12">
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
                        {/* Author Info */}
                        <div className="flex items-center space-x-3">
                          {article.author.avatar ? (
                            <img
                              src={article.author.avatar}
                              alt={article.author.name || article.author.username}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2">
                <Link
                  href={`/articles?page=${Math.max(1, page - 1)}`}
                  className={`px-4 py-2 rounded-lg border ${
                    page <= 1
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
                  }`}
                  aria-disabled={page <= 1}
                >
                  上一页
                </Link>

                <div className="flex space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (page <= 3) {
                      pageNum = i + 1;
                    } else if (page >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = page - 2 + i;
                    }

                    return (
                      <Link
                        key={pageNum}
                        href={`/articles?page=${pageNum}`}
                        className={`px-3 py-2 rounded-lg ${
                          pageNum === page
                            ? 'bg-green-500 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                        }`}
                      >
                        {pageNum}
                      </Link>
                    );
                  })}
                </div>

                <Link
                  href={`/articles?page=${Math.min(totalPages, page + 1)}`}
                  className={`px-4 py-2 rounded-lg border ${
                    page >= totalPages
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
                  }`}
                  aria-disabled={page >= totalPages}
                >
                  下一页
                </Link>
              </div>
            )}
          </>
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