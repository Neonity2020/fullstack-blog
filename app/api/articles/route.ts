import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import prisma from '@/lib/prisma';
import { getArticlesSafe } from '@/lib/db-fallback';
import { ArticleQueryParams, ArticlesResponse, ErrorResponse, CreateArticlePayload, FormattedArticle, JWTPayload } from '@/lib/types';

// 获取文章列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // 使用安全的文章获取函数，包含回退数据支持
    const { articles, total, totalPages, currentPage } = await getArticlesSafe(page, limit);

    // 格式化响应数据
    const formattedArticles = articles.map(article => ({
      ...article,
      tags: article.tags.map(at => at.tag),
      likesCount: article._count.likes,
      commentsCount: article._count.comments,
    }));

    return NextResponse.json({
      articles: formattedArticles,
      pagination: {
        page: currentPage,
        limit,
        total,
        pages: totalPages
      }
    });

  } catch (error) {
    console.error('获取文章列表错误:', error);
    return NextResponse.json(
      { error: '获取文章列表失败' },
      { status: 500 }
    );
  }
}

// 创建新文章
export async function POST(request: NextRequest) {
  try {
    // 验证用户身份
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }

    let decoded: JWTPayload;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as JWTPayload;
    } catch (error) {
      return NextResponse.json(
        { error: 'Token无效' },
        { status: 401 }
      );
    }

    let payload: CreateArticlePayload;
    try {
      payload = await request.json() as CreateArticlePayload;
    } catch (error) {
      return NextResponse.json(
        { error: '请求数据格式错误' },
        { status: 400 }
      );
    }

    const { title, content, excerpt, coverImage, tags } = payload;

    // 验证输入
    if (!title || !content) {
      return NextResponse.json(
        { error: '标题和内容为必填项' },
        { status: 400 }
      );
    }

    // 生成文章slug
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50);

    // 检查slug是否已存在
    const existingArticle = await prisma.article.findUnique({
      where: { slug }
    });

    const uniqueSlug = existingArticle
      ? `${slug}-${Date.now().toString(36)}`
      : slug;

    // 计算预计阅读时间（假设每分钟阅读200字）
    const readTime = Math.ceil(content.length / 200);

    // 创建文章
    const article = await prisma.article.create({
      data: {
        title,
        slug: uniqueSlug,
        content,
        excerpt: excerpt || content.substring(0, 200) + '...',
        coverImage,
        readTime,
        authorId: decoded.userId,
        status: 'DRAFT', // 默认创建为草稿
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
        }
      }
    });

    // 处理标签
    if (tags && Array.isArray(tags) && tags.length > 0) {
      for (const tagName of tags) {
        if (tagName.trim()) {
          // 查找或创建标签
          const tagSlug = tagName.toLowerCase().replace(/\s+/g, '-');
          let tag = await prisma.tag.findUnique({
            where: { slug: tagSlug }
          });

          if (!tag) {
            tag = await prisma.tag.create({
              data: {
                name: tagName.trim(),
                slug: tagSlug,
              }
            });
          }

          // 创建文章标签关联
          await prisma.articleTag.create({
            data: {
              articleId: article.id,
              tagId: tag.id,
            }
          });
        }
      }
    }

    // 重新获取文章数据（包含标签）
    const articleWithTags = await prisma.article.findUnique({
      where: { id: article.id },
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
        }
      }
    });

    return NextResponse.json({
      message: '文章创建成功',
      article: {
        ...articleWithTags,
        tags: articleWithTags?.tags.map(at => at.tag) || []
      }
    }, { status: 201 });

  } catch (error) {
    console.error('创建文章错误:', error);
    return NextResponse.json(
      { error: '创建文章失败' },
      { status: 500 }
    );
  }
}