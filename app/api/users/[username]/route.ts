import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// 获取用户公开信息
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        name: true,
        avatar: true,
        bio: true,
        coverImage: true,
        createdAt: true,
        _count: {
          select: {
            articles: {
              where: {
                status: 'PUBLISHED'
              }
            },
            followers: true,
            following: true,
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      );
    }

    // 获取用户的热门文章（前5篇）
    const popularArticles = await prisma.article.findMany({
      where: {
        authorId: user.id,
        status: 'PUBLISHED'
      },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImage: true,
        publishedAt: true,
        readTime: true,
        _count: {
          select: {
            likes: true,
            comments: true,
          }
        }
      },
      orderBy: [
        { publishedAt: 'desc' },
        { createdAt: 'desc' }
      ],
      take: 5
    });

    return NextResponse.json({
      user: {
        ...user,
        articlesCount: user._count.articles,
        followersCount: user._count.followers,
        followingCount: user._count.following,
      },
      popularArticles: popularArticles.map(article => ({
        ...article,
        likesCount: article._count.likes,
        commentsCount: article._count.comments,
      }))
    });

  } catch (error) {
    console.error('获取用户信息错误:', error);
    return NextResponse.json(
      { error: '获取用户信息失败' },
      { status: 500 }
    );
  }
}