'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Save, Send, Image, Hash, Clock, Eye, EyeOff } from 'lucide-react';

interface Tag {
  id: string;
  name: string;
  slug: string;
}

interface User {
  id: string;
  username: string;
  name: string | null;
}

export default function WritePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [readTime, setReadTime] = useState(0);
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Auto-calculate reading time
  useEffect(() => {
    const words = content.trim().split(/\s+/).length;
    const minutes = Math.ceil(words / 200); // Average reading speed: 200 words per minute
    setReadTime(minutes);
  }, [content]);

  // Auto-generate excerpt
  useEffect(() => {
    if (!excerpt && content) {
      const firstParagraph = content.split('\n')[0];
      setExcerpt(firstParagraph.substring(0, 160) + (firstParagraph.length > 160 ? '...' : ''));
    }
  }, [content, excerpt]);

  // Fetch available tags
  useEffect(() => {
    fetchTags();
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        router.push('/login');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      router.push('/login');
    }
  };

  const fetchTags = async () => {
    try {
      const response = await fetch('/api/tags');
      if (response.ok) {
        const data = await response.json();
        setTags(data.tags);
      }
    } catch (error) {
      console.error('Failed to fetch tags:', error);
    }
  };

  const handleSave = async (publishStatus: 'DRAFT' | 'PUBLISHED' = 'DRAFT') => {
    if (!title.trim() || !content.trim()) {
      alert('请填写标题和内容');
      return;
    }

    setIsLoading(true);
    setIsSaving(true);

    try {
      const response = await fetch('/api/articles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          excerpt: excerpt.trim() || content.substring(0, 160),
          coverImage: coverImage.trim() || null,
          tags: selectedTags,
          readTime,
          status: publishStatus,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        router.push(`/articles/${data.slug}`);
      } else {
        const error = await response.json();
        alert(error.message || '保存失败，请重试');
      }
    } catch (error) {
      console.error('Failed to save article:', error);
      alert('保存失败，请检查网络连接');
    } finally {
      setIsLoading(false);
      setIsSaving(false);
    }
  };

  const handleTagToggle = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };

  const formatContent = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br />')
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^### (.*$)/gm, '<h3>$1</h3>');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h1 className="text-lg font-semibold text-gray-900">写文章</h1>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-colors ${
                  showPreview
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span className="text-sm font-medium">
                  {showPreview ? '编辑模式' : '预览模式'}
                </span>
              </button>

              <button
                onClick={() => handleSave('DRAFT')}
                disabled={isLoading}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Save className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {isSaving && status === 'DRAFT' ? '保存中...' : '保存草稿'}
                </span>
              </button>

              <button
                onClick={() => handleSave('PUBLISHED')}
                disabled={isLoading}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {isLoading && status === 'PUBLISHED' ? '发布中...' : '发布文章'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title Input */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <input
                type="text"
                placeholder="文章标题"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-3xl font-bold text-gray-900 placeholder-gray-400 border-none outline-none resize-none bg-transparent"
              />
            </div>

            {/* Content Editor */}
            <div className="bg-white rounded-lg border border-gray-200">
              {!showPreview ? (
                <textarea
                  placeholder="开始写作...\n\n支持 Markdown 语法：\n**粗体** *斜体*\n# 标题\n## 副标题"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full h-96 p-6 text-gray-800 placeholder-gray-400 border-none outline-none resize-none bg-transparent leading-relaxed"
                />
              ) : (
                <div className="p-6">
                  <div
                    className="prose prose-lg max-w-none text-gray-800 leading-relaxed"
                    dangerouslySetInnerHTML={{
                      __html: formatContent(content) || '<p className="text-gray-400">开始写作...</p>'
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Article Settings */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">文章设置</h3>

              {/* Reading Time */}
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="w-4 h-4" />
                <span>预计阅读时间: {readTime} 分钟</span>
              </div>

              {/* Cover Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  封面图片
                </label>
                <div className="space-y-2">
                  <input
                    type="url"
                    placeholder="图片链接地址"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  {coverImage && (
                    <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
                      <img
                        src={coverImage}
                        alt="封面预览"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Excerpt */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  文章摘要
                </label>
                <textarea
                  placeholder="简要描述文章内容（如不填写将自动生成）"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  rows={3}
                />
              </div>
            </div>

            {/* Tags */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
              <div className="flex items-center space-x-2">
                <Hash className="w-4 h-4 text-gray-600" />
                <h3 className="text-lg font-semibold text-gray-900">标签</h3>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {tags.map((tag) => (
                  <label
                    key={tag.id}
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedTags.includes(tag.id)}
                      onChange={() => handleTagToggle(tag.id)}
                      className="rounded border-gray-300 text-green-500 focus:ring-green-500"
                    />
                    <span className="text-sm text-gray-700">{tag.name}</span>
                  </label>
                ))}
              </div>

              {selectedTags.length > 0 && (
                <div className="pt-2 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    已选择 {selectedTags.length} 个标签
                  </p>
                </div>
              )}
            </div>

            {/* Writing Tips */}
            <div className="bg-green-50 rounded-lg border border-green-200 p-4">
              <h4 className="text-sm font-semibold text-green-800 mb-2">写作提示</h4>
              <ul className="text-xs text-green-700 space-y-1">
                <li>• 使用 **粗体** 和 *斜体* 强调重点</li>
                <li>• 用 # ## ### 创建标题层级</li>
                <li>• 添加合适的标签帮助读者发现</li>
                <li>• 封面图片建议尺寸: 1200x630px</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}