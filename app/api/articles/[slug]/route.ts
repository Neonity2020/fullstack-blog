import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import prisma from '@/lib/prisma';
import { getArticleSafe } from '@/lib/db-fallback';

// 获取文章详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // 使用安全的文章获取函数
    const article = await getArticleSafe(slug);

    if (!article) {
      return NextResponse.json(
        { error: '文章不存在' },
        { status: 404 }
      );
    }

    // 格式化响应数据，确保数据一致性
    const formattedArticle = {
      ...article,
      tags: article.tags.map(at => at.tag || at),
      likesCount: article._count?.likes || 0,
      commentsCount: article._count?.comments || 0,
    };

    return NextResponse.json({
      article: formattedArticle
    });

  } catch (error) {
    console.error('获取文章详情错误:', error);
    return NextResponse.json(
      { error: '获取文章详情失败' },
      { status: 500 }
    );
  }
}

// 更新文章
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // 验证用户身份
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any;
    } catch (error) {
      return NextResponse.json(
        { error: 'Token无效' },
        { status: 401 }
      );
    }

    // 查找文章
    const existingArticle = await prisma.article.findUnique({
      where: { slug }
    });

    if (!existingArticle) {
      return NextResponse.json(
        { error: '文章不存在' },
        { status: 404 }
      );
    }

    // 检查是否是文章作者
    if (existingArticle.authorId !== decoded.userId) {
      return NextResponse.json(
        { error: '没有权限修改此文章' },
        { status: 403 }
      );
    }

    const { title, content, excerpt, coverImage, tags, status } = await request.json();

    // 更新文章数据
    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (excerpt !== undefined) updateData.excerpt = excerpt;
    if (coverImage !== undefined) updateData.coverImage = coverImage;
    if (status !== undefined) {
      updateData.status = status;
      if (status === 'PUBLISHED' && !existingArticle.publishedAt) {
        updateData.publishedAt = new Date();
      }
    }

    // 更新文章
    const article = await prisma.article.update({
      where: { slug },
      data: updateData,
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

    // 处理标签更新
    if (tags && Array.isArray(tags)) {
      // 删除现有标签关联
      await prisma.articleTag.deleteMany({
        where: { articleId: article.id }
      });

      // 添加新标签
      for (const tagName of tags) {
        if (tagName.trim()) {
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

          await prisma.articleTag.create({
            data: {
              articleId: article.id,
              tagId: tag.id,
            }
          });
        }
      }
    }

    // 重新获取文章数据
    const updatedArticle = await prisma.article.findUnique({
      where: { slug },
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
      message: '文章更新成功',
      article: {
        ...updatedArticle,
        tags: updatedArticle?.tags.map(at => at.tag) || []
      }
    });

  } catch (error) {
    console.error('更新文章错误:', error);
    return NextResponse.json(
      { error: '更新文章失败' },
      { status: 500 }
    );
  }
}

// 删除文章
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // 验证用户身份
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any;
    } catch (error) {
      return NextResponse.json(
        { error: 'Token无效' },
        { status: 401 }
      );
    }

    // 查找文章
    const article = await prisma.article.findUnique({
      where: { slug }
    });

    if (!article) {
      return NextResponse.json(
        { error: '文章不存在' },
        { status: 404 }
      );
    }

    // 检查是否是文章作者或管理员
    if (article.authorId !== decoded.userId && decoded.role !== 'ADMIN') {
      return NextResponse.json(
        { error: '没有权限删除此文章' },
        { status: 403 }
      );
    }

    // 删除文章（级联删除相关数据）
    await prisma.article.delete({
      where: { slug }
    });

    return NextResponse.json({
      message: '文章删除成功'
    });

  } catch (error) {
    console.error('删除文章错误:', error);
    return NextResponse.json(
      { error: '删除文章失败' },
      { status: 500 }
    );
  }
}