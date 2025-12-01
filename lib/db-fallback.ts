import prisma from './prisma';

// Sample fallback data for when database is not available
const fallbackArticles = [
  {
    id: '1',
    title: '欢迎来到 MediumClone',
    slug: 'welcome-to-mediumclone',
    excerpt: '这是一个现代化的博客平台，具有优雅的界面和丰富的功能。',
    content: '欢迎来到 MediumClone！\n\n这是一个功能齐全的博客平台，支持文章创作、用户管理、评论互动等功能。\n\n## 主要特性\n\n- 🎨 现代化的用户界面\n- ✍️ 富文本编辑器支持\n- 👥 用户认证与管理系统\n- 💬 评论与互动功能\n- 📱 完全响应式设计\n\n开始你的创作之旅吧！',
    coverImage: null,
    readTime: 3,
    status: 'PUBLISHED' as const,
    authorId: '1',
    publishedAt: new Date('2024-01-01'),
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    author: {
      id: '1',
      username: 'admin',
      name: '系统管理员',
      avatar: null,
      bio: 'MediumClone 系统管理员'
    },
    tags: [
      {
        id: '1',
        createdAt: new Date('2024-01-01'),
        articleId: '1',
        tagId: '1',
        tag: {
          id: '1',
          name: '介绍',
          slug: 'introduction',
          createdAt: new Date('2024-01-01'),
          description: null,
          color: null
        }
      }
    ],
    _count: {
      likes: 42,
      comments: 8
    }
  },
  {
    id: '2',
    title: '如何开始写作',
    slug: 'how-to-start-writing',
    excerpt: '学习如何在 MediumClone 上创作你的第一篇文章。',
    content: '写作是一种美妙的表达方式。在 MediumClone 上，你可以轻松地分享你的想法和故事。\n\n## 开始写作\n\n1. 点击右上角的"写文章"按钮\n2. 使用我们的富文本编辑器\n3. 添加标签和封面图片\n4. 发布你的作品\n\n写作从未如此简单！',
    coverImage: null,
    readTime: 5,
    status: 'PUBLISHED' as const,
    authorId: '1',
    publishedAt: new Date('2024-01-02'),
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
    author: {
      id: '1',
      username: 'admin',
      name: '系统管理员',
      avatar: null,
      bio: 'MediumClone 系统管理员'
    },
    tags: [
      {
        id: '2',
        createdAt: new Date('2024-01-02'),
        articleId: '2',
        tagId: '2',
        tag: {
          id: '2',
          name: '教程',
          slug: 'tutorial',
          createdAt: new Date('2024-01-02'),
          description: null,
          color: null
        }
      }
    ],
    _count: {
      likes: 28,
      comments: 5
    }
  }
];

const fallbackUser = {
  id: '1',
  username: 'admin',
  name: '系统管理员',
  email: 'admin@mediumclone.com',
  avatar: null,
  bio: 'MediumClone 系统管理员，负责平台维护和内容管理。',
  createdAt: new Date('2023-01-01'),
  _count: {
    articles: 2,
    followers: 156,
    following: 23
  }
};

// Wrapper function to safely execute database operations with fallback
export async function safeDbOperation<T>(
  operation: () => Promise<T>,
  fallback: T
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    console.warn('Database operation failed, using fallback data:', error);
    return fallback;
  }
}

// Safe article operations
export async function getArticlesSafe(page: number = 1, limit: number = 12) {
  return safeDbOperation(
    async () => {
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
                bio: true,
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

      // If no articles found in database, return fallback data for development
      if (total === 0 && page === 1) {
        console.log('No articles found in database, using fallback data for development');
        return {
          articles: fallbackArticles,
          total: fallbackArticles.length,
          totalPages: Math.ceil(fallbackArticles.length / limit),
          currentPage: page
        };
      }

      return {
        articles,
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: page
      };
    },
    {
      articles: fallbackArticles,
      total: fallbackArticles.length,
      totalPages: 1,
      currentPage: page
    }
  );
}

// Safe user operations
export async function getUserSafe(username: string) {
  return safeDbOperation(
    async () => {
      return await prisma.user.findUnique({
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
              articles: { where: { status: 'PUBLISHED' } },
              followers: true,
              following: true,
            }
          }
        }
      });
    },
    fallbackUser
  );
}

// Safe article operations
export async function getArticleSafe(slug: string) {
  try {
    const article = await prisma.article.findUnique({
      where: { slug, status: 'PUBLISHED' },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
            bio: true,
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
      }
    });

    // If article is found in database, return it
    if (article) {
      console.log(`Article with slug '${slug}' found in database`);
      return article;
    }

    // If article is not found, try to find it in fallback data
    console.log(`Article with slug '${slug}' not found in database, checking fallback`);
    const fallbackArticle = fallbackArticles.find(a => a.slug === slug);

    if (fallbackArticle) {
      console.log(`Article with slug '${slug}' found in fallback data`);
      return fallbackArticle;
    }

    // If not found in fallback either, return the first fallback article as default
    console.log(`Article with slug '${slug}' not found anywhere, using first fallback`);
    return fallbackArticles[0];

  } catch (error) {
    console.error(`Database error for slug '${slug}':`, error);

    // On database error, try to find in fallback data
    const fallbackArticle = fallbackArticles.find(a => a.slug === slug);

    if (fallbackArticle) {
      console.log(`Using fallback article for slug '${slug}' due to database error`);
      return fallbackArticle;
    }

    // If not found in fallback, return first fallback article
    console.log(`Using first fallback article for slug '${slug}' due to database error`);
    return fallbackArticles[0];
  }
}

// Safe user articles
export async function getUserArticlesSafe(userId: string) {
  return safeDbOperation(
    async () => {
      return await prisma.article.findMany({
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
    },
    fallbackArticles
  );
}

// Safe related articles
export async function getRelatedArticlesSafe(currentArticleId: string, tagIds: string[]) {
  return safeDbOperation(
    async () => {
      return await prisma.article.findMany({
        where: {
          id: {
            not: currentArticleId
          },
          status: 'PUBLISHED',
          tags: {
            some: {
              tagId: {
                in: tagIds
              }
            }
          }
        },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverImage: true,
          readTime: true,
          publishedAt: true,
          author: {
            select: {
              id: true,
              username: true,
              name: true,
              avatar: true,
              bio: true,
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
        orderBy: {
          publishedAt: 'desc'
        },
        take: 3
      });
    },
    fallbackArticles.slice(1, 4) // Return fallback articles excluding the first one (current article)
  );
}

export default {
  getArticlesSafe,
  getUserSafe,
  getArticleSafe,
  getUserArticlesSafe,
  getRelatedArticlesSafe
};