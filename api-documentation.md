# Medium风格多人博客系统 - API文档

## 📋 API概览

本文档描述了Medium风格多人博客系统的RESTful API接口设计，包含用户认证、文章管理、用户互动等核心功能。

---

## 🔑 认证机制

### JWT Token认证
- **类型**: Bearer Token
- **有效期**: 7天
- **存储**: HTTP-only Cookie
- **算法**: HS256

### Token格式
```
Authorization: Bearer <token>
```

---

## 👤 用户认证API

### 1. 用户注册
**POST** `/api/auth/register`

**请求体**:
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "name": "John Doe",
  "password": "password123"
}
```

**响应**:
```json
{
  "message": "注册成功",
  "user": {
    "id": "clx...",
    "email": "user@example.com",
    "username": "johndoe",
    "name": "John Doe",
    "avatar": null,
    "bio": null,
    "role": "READER",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**状态码**:
- `201`: 注册成功
- `400`: 输入验证错误
- `409`: 邮箱或用户名已存在
- `500`: 服务器错误

---

### 2. 用户登录
**POST** `/api/auth/login`

**请求体**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**响应**:
```json
{
  "message": "登录成功",
  "user": {
    "id": "clx...",
    "email": "user@example.com",
    "username": "johndoe",
    "name": "John Doe",
    "avatar": null,
    "bio": null,
    "role": "READER",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGc..."
}
```

**Cookie设置**:
- `auth-token`: JWT Token (HTTP-only, 7天有效期)

**状态码**:
- `200`: 登录成功
- `400`: 输入验证错误
- `401`: 密码错误
- `403`: 账户被禁用
- `404`: 用户不存在
- `500`: 服务器错误

---

### 3. 用户登出
**POST** `/api/auth/logout`

**请求头**: 需要认证

**响应**:
```json
{
  "message": "登出成功"
}
```

**Cookie操作**: 清除auth-token

**状态码**:
- `200`: 登出成功
- `500`: 服务器错误

---

### 4. 获取当前用户信息
**GET** `/api/auth/me`

**请求头**: 需要认证

**响应**:
```json
{
  "user": {
    "id": "clx...",
    "email": "user@example.com",
    "username": "johndoe",
    "name": "John Doe",
    "avatar": null,
    "bio": null,
    "role": "READER",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**状态码**:
- `200`: 获取成功
- `401`: 未登录或Token无效
- `404`: 用户不存在
- `500`: 服务器错误

---

### 5. 更新当前用户信息
**PUT** `/api/auth/me`

**请求头**: 需要认证

**请求体**:
```json
{
  "name": "John Doe Updated",
  "bio": "This is my bio",
  "avatar": "https://example.com/avatar.jpg",
  "coverImage": "https://example.com/cover.jpg"
}
```

**响应**:
```json
{
  "message": "用户信息更新成功",
  "user": {
    "id": "clx...",
    "email": "user@example.com",
    "username": "johndoe",
    "name": "John Doe Updated",
    "avatar": "https://example.com/avatar.jpg",
    "bio": "This is my bio",
    "coverImage": "https://example.com/cover.jpg",
    "role": "READER",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**状态码**:
- `200`: 更新成功
- `401`: 未登录或Token无效
- `500`: 服务器错误

---

## 📝 文章管理API

### 1. 获取文章列表
**GET** `/api/articles`

**查询参数**:
- `page`: 页码 (默认: 1)
- `limit`: 每页数量 (默认: 10, 最大: 50)
- `tag`: 标签slug (可选)
- `author`: 作者用户名 (可选)
- `search`: 搜索关键词 (可选)

**响应**:
```json
{
  "articles": [
    {
      "id": "clx...",
      "title": "文章标题",
      "slug": "article-title",
      "excerpt": "文章摘要...",
      "coverImage": "https://example.com/cover.jpg",
      "readTime": 5,
      "status": "PUBLISHED",
      "publishedAt": "2024-01-01T00:00:00.000Z",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "author": {
        "id": "clx...",
        "username": "johndoe",
        "name": "John Doe",
        "avatar": "https://example.com/avatar.jpg"
      },
      "tags": [
        {
          "id": "clx...",
          "name": "技术",
          "slug": "tech",
          "description": "技术相关文章",
          "color": "#FF6B6B"
        }
      ],
      "likesCount": 42,
      "commentsCount": 15
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```

**状态码**:
- `200`: 获取成功
- `500`: 服务器错误

---

### 2. 创建新文章
**POST** `/api/articles`

**请求头**: 需要认证

**请求体**:
```json
{
  "title": "我的文章标题",
  "content": "文章内容...",
  "excerpt": "文章摘要...",
  "coverImage": "https://example.com/cover.jpg",
  "tags": ["技术", "JavaScript", "Web开发"]
}
```

**响应**:
```json
{
  "message": "文章创建成功",
  "article": {
    "id": "clx...",
    "title": "我的文章标题",
    "slug": "my-article-title",
    "excerpt": "文章摘要...",
    "content": "文章内容...",
    "coverImage": "https://example.com/cover.jpg",
    "readTime": 5,
    "status": "DRAFT",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "author": {
      "id": "clx...",
      "username": "johndoe",
      "name": "John Doe",
      "avatar": "https://example.com/avatar.jpg"
    },
    "tags": [
      {
        "id": "clx...",
        "name": "技术",
        "slug": "tech",
        "description": null,
        "color": null
      }
    ]
  }
}
```

**状态码**:
- `201`: 创建成功
- `400`: 输入验证错误
- `401`: 未登录
- `500`: 服务器错误

---

### 3. 获取文章详情
**GET** `/api/articles/{slug}`

**响应**:
```json
{
  "article": {
    "id": "clx...",
    "title": "文章标题",
    "slug": "article-title",
    "excerpt": "文章摘要...",
    "content": "文章内容...",
    "coverImage": "https://example.com/cover.jpg",
    "readTime": 5,
    "status": "PUBLISHED",
    "publishedAt": "2024-01-01T00:00:00.000Z",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "author": {
      "id": "clx...",
      "username": "johndoe",
      "name": "John Doe",
      "avatar": "https://example.com/avatar.jpg",
      "bio": "这是我的个人简介"
    },
    "tags": [
      {
        "id": "clx...",
        "name": "技术",
        "slug": "tech",
        "description": "技术相关文章",
        "color": "#FF6B6B"
      }
    ],
    "likesCount": 42,
    "commentsCount": 15
  }
}
```

**状态码**:
- `200`: 获取成功
- `404`: 文章不存在
- `500`: 服务器错误

---

### 4. 更新文章
**PUT** `/api/articles/{slug}`

**请求头**: 需要认证

**请求体**:
```json
{
  "title": "更新的文章标题",
  "content": "更新的文章内容...",
  "excerpt": "更新的文章摘要...",
  "coverImage": "https://example.com/new-cover.jpg",
  "tags": ["更新标签"],
  "status": "PUBLISHED"
}
```

**响应**:
```json
{
  "message": "文章更新成功",
  "article": {
    // 更新的文章数据
  }
}
```

**状态码**:
- `200`: 更新成功
- `401`: 未登录
- `403`: 没有权限
- `404`: 文章不存在
- `500`: 服务器错误

---

### 5. 删除文章
**DELETE** `/api/articles/{slug}`

**请求头**: 需要认证

**响应**:
```json
{
  "message": "文章删除成功"
}
```

**状态码**:
- `200`: 删除成功
- `401`: 未登录
- `403`: 没有权限
- `404`: 文章不存在
- `500`: 服务器错误

---

## 👥 用户管理API

### 1. 获取用户公开信息
**GET** `/api/users/{username}`

**响应**:
```json
{
  "user": {
    "id": "clx...",
    "username": "johndoe",
    "name": "John Doe",
    "avatar": "https://example.com/avatar.jpg",
    "bio": "这是我的个人简介",
    "coverImage": "https://example.com/cover.jpg",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "articlesCount": 10,
    "followersCount": 100,
    "followingCount": 50
  },
  "popularArticles": [
    {
      "id": "clx...",
      "title": "热门文章标题",
      "slug": "popular-article",
      "excerpt": "文章摘要...",
      "coverImage": "https://example.com/cover.jpg",
      "publishedAt": "2024-01-01T00:00:00.000Z",
      "readTime": 5,
      "likesCount": 42,
      "commentsCount": 15
    }
  ]
}
```

**状态码**:
- `200`: 获取成功
- `404`: 用户不存在
- `500`: 服务器错误

---

### 2. 获取用户的文章列表
**GET** `/api/users/{username}/articles`

**查询参数**:
- `page`: 页码 (默认: 1)
- `limit`: 每页数量 (默认: 10)
- `status`: 文章状态 (默认: PUBLISHED, 可选: ALL, DRAFT, PUBLISHED, ARCHIVED)

**响应**:
```json
{
  "articles": [
    // 文章列表数据（同获取文章列表）
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 20,
    "pages": 2
  }
}
```

**状态码**:
- `200`: 获取成功
- `404`: 用户不存在
- `500`: 服务器错误

---

## 🔧 错误处理

### 标准错误响应格式
```json
{
  "error": "错误消息"
}
```

### 常见HTTP状态码
- `200`: 请求成功
- `201`: 创建成功
- `400`: 请求参数错误
- `401`: 未认证（需要登录）
- `403`: 无权限
- `404`: 资源不存在
- `409`: 资源冲突（如重复）
- `500`: 服务器内部错误

---

## 📋 使用示例

### 1. 用户注册和登录
```javascript
// 注册
const registerResponse = await fetch('/api/auth/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'user@example.com',
    username: 'johndoe',
    password: 'password123'
  })
});

// 登录
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});
```

### 2. 创建文章（需要认证）
```javascript
const createResponse = await fetch('/api/articles', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  credentials: 'include', // 包含cookie
  body: JSON.stringify({
    title: '我的文章',
    content: '文章内容...',
    tags: ['技术', '编程']
  })
});
```

### 3. 获取文章列表
```javascript
const articlesResponse = await fetch('/api/articles?page=1&limit=10&tag=tech');
const data = await articlesResponse.json();
console.log(data.articles);
```

---

## 🔒 安全考虑

1. **密码安全**
   - 密码使用bcrypt加密存储
   - 密码强度验证（最少6位）

2. **认证安全**
   - 使用JWT Token进行身份验证
   - Token存储在HTTP-only Cookie中
   - Token有效期为7天

3. **权限控制**
   - 用户只能编辑/删除自己的文章
   - 管理员可以删除任何文章
   - 需要认证的操作会验证Token有效性

4. **输入验证**
   - 所有输入都进行验证和清理
   - 邮箱格式验证
   - 用户名格式验证
   - SQL注入防护（通过Prisma ORM）

---

这个API文档为Medium风格的多人博客系统提供了完整的接口说明，支持用户认证、内容管理和社交互动等核心功能。所有API都遵循RESTful设计原则，并考虑了安全性和性能优化。如需其他功能的API，请告诉我！我会继续完善系统功能。