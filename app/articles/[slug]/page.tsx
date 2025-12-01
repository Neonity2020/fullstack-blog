import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Heart, MessageCircle, Share2, Bookmark, Clock, User } from 'lucide-react';
import { getArticleSafe, getRelatedArticlesSafe } from '@/lib/db-fallback';

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  readTime: number | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    username: string;
    name: string | null;
    avatar: string | null;
    bio: string | null;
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

async function getArticle(slug: string): Promise<Article | null> {
  try {
    // 使用安全的文章获取函数，包含回退数据支持
    const article = await getArticleSafe(slug);
    return article;
  } catch (error) {
    console.error('Failed to fetch article:', error);
    return null;
  }
}

async function getRelatedArticles(currentArticleId: string, tags: string[]): Promise<Article[]> {
  try {
    // 使用安全的相关文章获取函数，包含回退数据支持
    const articles = await getRelatedArticlesSafe(currentArticleId, tags);
    return articles;
  } catch (error) {
    console.error('Failed to fetch related articles:', error);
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

function formatReadingTime(minutes: number | null): string {
  if (!minutes) return '';
  return `${minutes} 分钟阅读`;
}

export default async function ArticlePage({
  params
}: {
  params: Promise<{ slug: string }>
}) {
  let article;
  let relatedArticles = [];

  try {
    const { slug } = await params;
    article = await getArticle(slug);

    if (!article) {
      console.error(`Article not found for slug: ${slug}`);
      notFound();
    }

    const tagIds = article.tags.map((tagItem) => tagItem.tag?.id || tagItem.id);
    relatedArticles = await getRelatedArticles(article.id, tagIds);
  } catch (error) {
    console.error('Error loading article:', error);
    throw new Error('无法加载文章，请稍后重试');
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Article Header */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="space-y-8">
          {/* Breadcrumb */}
          <nav className="flex items-center space-x-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-gray-700">首页</Link>
            <span>/</span>
            <Link href="/articles" className="hover:text-gray-700">文章</Link>
            <span>/</span>
            <span className="text-gray-900 truncate">{article.title}</span>
          </nav>

          {/* Article Title */}
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
            {article.title}
          </h1>

          {/* Article Excerpt */}
          {article.excerpt && (
            <p className="text-xl text-gray-600 leading-relaxed">{article.excerpt}</p>
          )}

          {/* Author Info */}
          <div className="flex items-center justify-between py-6 border-y border-gray-200">
            <div className="flex items-center space-x-4">
              <Link href={`/${article.author.username}`} className="flex-shrink-0">
                {article.author.avatar ? (
                  <img
                    src={article.author.avatar}
                    alt={article.author.name || article.author.username}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-gray-600" />
                  </div>
                )}
              </Link>

              <div className="space-y-1">
                <Link
                  href={`/${article.author.username}`}
                  className="text-lg font-semibold text-gray-900 hover:text-green-500"
                >
                  {article.author.name || article.author.username}
                </Link>
                <div className="flex items-center space-x-3 text-sm text-gray-500">
                  <span>{formatDate(article.publishedAt)}</span>
                  {article.readTime && (
                    <>
                      <span>·</span>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{formatReadingTime(article.readTime)}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              <button className="flex items-center space-x-2 px-4 py-2 rounded-full border border-gray-300 hover:bg-gray-50 transition-colors">
                <Heart className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium">{article._count?.likes || 0}</span>
              </button>
              <button className="p-2 rounded-full border border-gray-300 hover:bg-gray-50 transition-colors">
                <Share2 className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 rounded-full border border-gray-300 hover:bg-gray-50 transition-colors">
                <Bookmark className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Tags */}
          {article.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {article.tags.map((tagItem) => {
                const tag = tagItem.tag || tagItem;
                return (
                  <Link
                    key={tag.id}
                    href={`/tags/${tag.slug}`}
                    className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full hover:bg-gray-200 transition-colors"
                  >
                    {tag.name}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Article Cover Image */}
      {article.coverImage && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
          <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Article Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="prose prose-lg max-w-none">
          <div
            className="text-gray-800 leading-relaxed whitespace-pre-wrap"
            dangerouslySetInnerHTML={{
              __html: article.content
                .replace(/\n/g, '<br />')
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
            }}
          />
        </div>
      </div>

      {/* Author Bio */}
      {article.author.bio && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="bg-gray-50 rounded-lg p-8">
            <div className="flex items-start space-x-4">
              <Link href={`/${article.author.username}`} className="flex-shrink-0">
                {article.author.avatar ? (
                  <img
                    src={article.author.avatar}
                    alt={article.author.name || article.author.username}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
                    <User className="w-8 h-8 text-gray-600" />
                  </div>
                )}
              </Link>
              <div className="flex-1 space-y-2">
                <Link
                  href={`/${article.author.username}`}
                  className="text-xl font-semibold text-gray-900 hover:text-green-500"
                >
                  {article.author.name || article.author.username}
                </Link>
                <p className="text-gray-600 leading-relaxed">{article.author.bio}</p>
                <Link
                  href={`/${article.author.username}`}
                  className="inline-flex items-center text-green-500 hover:text-green-600 font-medium"
                >
                  查看个人主页
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comments Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 border-t border-gray-200">
        <div className="py-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">评论</h2>
            <div className="flex items-center space-x-2 text-gray-500">
              <MessageCircle className="w-5 h-5" />
              <span>{article._count?.comments || 0} 条评论</span>
            </div>
          </div>

          {/* Comment Form */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
            <textarea
              placeholder="写下你的评论..."
              className="w-full p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              rows={4}
            />
            <div className="flex justify-end mt-4">
              <button className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                发表评论
              </button>
            </div>
          </div>

          {/* Comments List */}
          <div className="space-y-6">
            <div className="text-center py-8 text-gray-500">
              <MessageCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>暂无评论，快来发表第一条评论吧！</p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 border-t border-gray-200">
          <div className="py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">相关文章</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedArticles.map((relatedArticle) => (
                <Link
                  key={relatedArticle.id}
                  href={`/articles/${relatedArticle.slug}`}
                  className="group"
                >
                  <div className="space-y-3">
                    {relatedArticle.coverImage ? (
                      <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
                        <img
                          src={relatedArticle.coverImage}
                          alt={relatedArticle.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className="aspect-video bg-gradient-to-br from-green-100 to-blue-100 rounded-lg flex items-center justify-center">
                        <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                    )}
                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-green-500 transition-colors line-clamp-2">
                      {relatedArticle.title}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {relatedArticle.excerpt || '暂无摘要'}
                    </p>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <span>{relatedArticle.author.name || relatedArticle.author.username}</span>
                      <span>·</span>
                      <span>{formatDate(relatedArticle.publishedAt)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>
}) {
  try {
    const { slug } = await params;
    const article = await getArticle(slug);

    if (!article) {
      return {
        title: '文章未找到',
        description: '文章不存在或已被删除'
      };
    }

    return {
      title: `${article.title} - MediumClone`,
      description: article.excerpt || article.content.substring(0, 160),
      openGraph: {
        title: article.title,
        description: article.excerpt || article.content.substring(0, 160),
        type: 'article',
        publishedTime: article.publishedAt?.toISOString(),
        authors: [article.author.name || article.author.username],
        images: article.coverImage ? [article.coverImage] : []
      },
      twitter: {
        card: 'summary_large_image',
        title: article.title,
        description: article.excerpt || article.content.substring(0, 160),
        images: article.coverImage ? [article.coverImage] : []
      }
    };
  } catch (error) {
    console.error('Error generating metadata:', error);
    return {
      title: 'MediumClone',
      description: '现代化的博客平台'
    };
  }
}