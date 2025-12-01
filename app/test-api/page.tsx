'use client';

import { useState } from 'react';

export default function TestAPI() {
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const testAPIs = async () => {
    setIsLoading(true);
    setTestResults([]);

    try {
      // 1. 测试获取文章列表
      addResult('测试获取文章列表...');
      const articlesResponse = await fetch('/api/articles?page=1&limit=5');
      if (articlesResponse.ok) {
        const articlesData = await articlesResponse.json();
        addResult(`✅ 获取文章列表成功，共 ${articlesData.articles.length} 篇文章`);
      } else {
        addResult(`❌ 获取文章列表失败: ${articlesResponse.status}`);
      }

      // 2. 测试用户注册
      addResult('测试用户注册...');
      const registerResponse = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          username: 'testuser',
          name: 'Test User',
          password: 'password123'
        })
      });

      if (registerResponse.ok) {
        const registerData = await registerResponse.json();
        addResult(`✅ 用户注册成功: ${registerData.user.username}`);
      } else {
        const errorData = await registerResponse.json();
        addResult(`⚠️ 用户注册失败: ${errorData.error} (可能是用户已存在)`);
      }

      // 3. 测试用户登录
      addResult('测试用户登录...');
      const loginResponse = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123'
        })
      });

      if (loginResponse.ok) {
        const loginData = await loginResponse.json();
        addResult(`✅ 用户登录成功: ${loginData.user.username}`);

        // 4. 测试获取当前用户信息
        addResult('测试获取当前用户信息...');
        const meResponse = await fetch('/api/auth/me', {
          credentials: 'include'
        });

        if (meResponse.ok) {
          const meData = await meResponse.json();
          addResult(`✅ 获取用户信息成功: ${meData.user.username}`);
        } else {
          addResult(`❌ 获取用户信息失败: ${meResponse.status}`);
        }

        // 5. 测试创建文章
        addResult('测试创建文章...');
        const createResponse = await fetch('/api/articles', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            title: '测试文章标题',
            content: '这是测试文章的内容，用于验证API是否正常工作。',
            excerpt: '这是文章的简短摘要...',
            tags: ['测试', 'API']
          })
        });

        if (createResponse.ok) {
          const createData = await createResponse.json();
          addResult(`✅ 创建文章成功: ${createData.article.title} (slug: ${createData.article.slug})`);
        } else {
          const errorData = await createResponse.json();
          addResult(`❌ 创建文章失败: ${errorData.error}`);
        }

      } else {
        const errorData = await loginResponse.json();
        addResult(`❌ 用户登录失败: ${errorData.error}`);
      }

      addResult('🎉 API测试完成！');

    } catch (error) {
      addResult(`❌ 测试过程中出现错误: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">API测试页面</h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">测试功能</h2>
          <p className="text-gray-600 mb-4">
            这个页面用于测试我们刚刚创建的基础API功能，包括文章列表、用户认证和文章创建。
          </p>

          <button
            onClick={testAPIs}
            disabled={isLoading}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            {isLoading ? '测试中...' : '开始测试'}
          </button>
        </div>

        {testResults.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">测试结果</h2>
            <div className="space-y-2 font-mono text-sm">
              {testResults.map((result, index) => (
                <div key={index} className="border-l-4 border-blue-500 pl-3 py-1">
                  {result}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}