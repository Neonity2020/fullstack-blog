import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// 获取用户的文章列表
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || 'PUBLISHED'; // 默认只显示已发布文章

    const skip = (page - 1) * limit;

    // 查找用户
    const user = await prisma.user.findUnique({
      where: { username },
      select: { id: true }
    });

    if (!user) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      );
    }

    // 构建查询条件
    const where: any = {
      authorId: user.id
    };

    if (status !== 'ALL') {
      where.status = status;
    }

    // 获取文章列表
    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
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
        orderBy: {
          publishedAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.article.count({ where })
    ]);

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
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('获取用户文章列表错误:', error);
    return NextResponse.json(
      { error: '获取用户文章列表失败' },
      { status: 500 }
    );
  }
}