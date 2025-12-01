import { NextRequest, NextResponse } from 'next/server';

// 用户登出
export async function POST(request: NextRequest) {
  try {
    // 创建响应
    const response = NextResponse.json({
      message: '登出成功'
    });

    // 清除认证cookie
    response.cookies.set('auth-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('登出错误:', error);
    return NextResponse.json(
      { error: '登出失败' },
      { status: 500 }
    );
  }
}