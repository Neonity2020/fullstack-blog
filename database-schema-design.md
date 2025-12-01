# Medium风格多人博客系统 - 数据库Schema设计

## 📊 数据库架构概览

本数据库设计为Medium风格的多人博客系统，采用PostgreSQL数据库和Prisma ORM。设计遵循了完整性、可扩展性和性能优化的原则。

---

## 🗂️ 数据表结构

### 1. 用户表 (users)

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | String (CUID) | 用户唯一标识 | 主键 |
| email | String | 邮箱地址 | 唯一 |
| username | String | 用户名 | 唯一 |
| name | String? | 显示名称 | 可选 |
| bio | String? | 个人简介 | 可选，长文本 |
| avatar | String? | 头像URL | 可选 |
| coverImage | String? | 封面图片URL | 可选 |
| password | String | 密码（加密） | 必填 |
| role | UserRole | 用户角色 | 默认READER |
| isActive | Boolean | 账户状态 | 默认true |
| createdAt | DateTime | 创建时间 | 自动 |
| updatedAt | DateTime | 更新时间 | 自动更新 |
| lastLoginAt | DateTime? | 最后登录时间 | 可选 |

**关联关系:**
- 一对多：文章、评论、点赞、收藏、通知
- 多对多：关注关系（自引用）

---

### 2. 文章表 (articles)

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | String (CUID) | 文章唯一标识 | 主键 |
| title | String | 文章标题 | 必填 |
| slug | String | URL友好标识 | 唯一 |
| excerpt | String? | 文章摘要 | 可选，长文本 |
| content | String | 文章内容 | 必填，长文本 |
| coverImage | String? | 封面图片URL | 可选 |
| readTime | Int? | 预计阅读时间（分钟） | 可选 |
| status | ArticleStatus | 文章状态 | 默认DRAFT |
| publishedAt | DateTime? | 发布时间 | 可选 |
| createdAt | DateTime | 创建时间 | 自动 |
| updatedAt | DateTime | 更新时间 | 自动更新 |
| authorId | String | 作者ID | 外键 |

**关联关系:**
- 多对一：用户（作者）
- 多对多：标签
- 一对多：评论、点赞、收藏

---

### 3. 标签表 (tags)

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | String (CUID) | 标签唯一标识 | 主键 |
| name | String | 标签名称 | 唯一 |
| slug | String | URL友好标识 | 唯一 |
| description | String? | 标签描述 | 可选，长文本 |
| color | String? | 标签颜色（十六进制） | 可选 |
| createdAt | DateTime | 创建时间 | 自动 |

**关联关系:**
- 多对多：文章（通过article_tags表）

---

### 4. 文章标签关联表 (article_tags)

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | String (CUID) | 关联唯一标识 | 主键 |
| articleId | String | 文章ID | 外键 |
| tagId | String | 标签ID | 外键 |
| createdAt | DateTime | 创建时间 | 自动 |

**约束:**
- 复合唯一索引：[articleId, tagId]

---

### 5. 评论表 (comments)

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | String (CUID) | 评论唯一标识 | 主键 |
| content | String | 评论内容 | 必填，长文本 |
| authorId | String | 评论者ID | 外键 |
| articleId | String | 文章ID | 外键 |
| parentId | String? | 父评论ID | 外键（自引用） |
| createdAt | DateTime | 创建时间 | 自动 |
| updatedAt | DateTime | 更新时间 | 自动更新 |

**关联关系:**
- 多对一：用户（评论者）、文章
- 自引用：支持嵌套评论

---

### 6. 点赞表 (likes)

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | String (CUID) | 点赞唯一标识 | 主键 |
| userId | String | 用户ID | 外键 |
| articleId | String | 文章ID | 外键 |
| createdAt | DateTime | 创建时间 | 自动 |

**约束:**
- 复合唯一索引：[userId, articleId]

---

### 7. 收藏表 (bookmarks)

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | String (CUID) | 收藏唯一标识 | 主键 |
| userId | String | 用户ID | 外键 |
| articleId | String | 文章ID | 外键 |
| createdAt | DateTime | 创建时间 | 自动 |

**约束:**
- 复合唯一索引：[userId, articleId]

---

### 8. 关注表 (follows)

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | String (CUID) | 关注关系唯一标识 | 主键 |
| followerId | String | 关注者ID | 外键 |
| followingId | String | 被关注者ID | 外键 |
| createdAt | DateTime | 创建时间 | 自动 |

**约束:**
- 复合唯一索引：[followerId, followingId]

---

### 9. 通知表 (notifications)

| 字段 | 类型 | 描述 | 约束 |
|------|------|------|------|
| id | String (CUID) | 通知唯一标识 | 主键 |
| userId | String | 接收用户ID | 外键 |
| type | NotificationType | 通知类型 | 必填 |
| title | String | 通知标题 | 必填 |
| content | String? | 通知内容 | 可选，长文本 |
| isRead | Boolean | 是否已读 | 默认false |
| data | String? | 附加数据（JSON） | 可选 |
| createdAt | DateTime | 创建时间 | 自动 |

---

## 🏷️ 枚举类型

### UserRole（用户角色）
- `READER` - 读者（普通用户）
- `WRITER` - 作者（可以发布文章）
- `ADMIN` - 管理员（系统管理）

### ArticleStatus（文章状态）
- `DRAFT` - 草稿（未发布）
- `PUBLISHED` - 已发布（公开可见）
- `ARCHIVED` - 已归档（不再公开）

### NotificationType（通知类型）
- `COMMENT` - 评论通知
- `LIKE` - 点赞通知
- `FOLLOW` - 关注通知
- `ARTICLE_PUBLISH` - 文章发布通知
- `SYSTEM` - 系统通知

---

## 🔗 数据库关系图

```
User (1) ←------→ (N) Article        (作者-文章)
User (1) ←------→ (N) Comment        (用户-评论)
User (1) ←------→ (N) Like           (用户-点赞)
User (1) ←------→ (N) Bookmark       (用户-收藏)
User (1) ←------→ (N) Notification   (用户-通知)
User (M) ←------→ (N) User           (关注关系，自引用)

Article (1) ←------→ (N) Comment     (文章-评论)
Article (1) ←------→ (N) Like        (文章-点赞)
Article (1) ←------→ (N) Bookmark    (文章-收藏)
Article (M) ←------→ (N) Tag         (文章-标签，多对多)
```

---

## 🔍 索引设计

### 性能优化索引
1. **用户表**
   - `email` (唯一索引)
   - `username` (唯一索引)
   - `createdAt` (普通索引，用于排序)

2. **文章表**
   - `slug` (唯一索引)
   - `authorId` (外键索引)
   - `status` (普通索引，用于过滤)
   - `publishedAt` (普通索引，用于排序)
   - `createdAt` (普通索引，用于排序)

3. **评论表**
   - `articleId` (外键索引)
   - `authorId` (外键索引)
   - `parentId` (外键索引)
   - `createdAt` (普通索引，用于排序)

4. **其他表**
   - 所有外键字段自动创建索引
   - 复合唯一约束自动创建索引

---

## 🛡️ 数据完整性约束

### 参照完整性
- 所有外键关系都设置了 `ON DELETE CASCADE`
- 删除用户时，相关的文章、评论、点赞等都会被级联删除
- 删除文章时，相关的评论、点赞、收藏等都会被级联删除

### 业务规则约束
1. **用户相关**
   - 邮箱地址必须唯一
   - 用户名必须唯一
   - 用户角色有默认值READER

2. **文章相关**
   - 文章slug必须唯一（用于URL）
   - 文章状态有默认值DRAFT
   - 发布时间只有在状态为PUBLISHED时才设置

3. **互动相关**
   - 用户只能点赞一篇文章一次（复合唯一约束）
   - 用户只能收藏一篇文章一次（复合唯一约束）
   - 用户不能关注自己（需要在应用层验证）
   - 用户不能重复关注同一个用户（复合唯一约束）

---

## 📈 扩展性考虑

### 未来可能的扩展
1. **文章系列/专题**
   - 可以添加Series模型来组织系列文章

2. **文章版本控制**
   - 可以添加ArticleVersion模型来保存文章历史版本

3. **用户权限细化**
   - 可以添加更细粒度的权限控制

4. **内容审核**
   - 可以添加审核状态和相关字段

5. **统计分析**
   - 可以添加文章阅读统计、用户活跃度等分析表

---

## 🚀 性能优化建议

### 查询优化
1. **常用查询场景**
   - 获取用户的文章列表：通过authorId索引
   - 获取文章详情：通过slug或id
   - 获取文章评论：通过articleId索引
   - 获取用户通知：通过userId + isRead组合索引

2. **分页策略**
   - 使用时间戳游标分页（cursor-based pagination）
   - 避免深度分页的性能问题

3. **缓存策略**
   - 热门文章列表可以缓存
   - 用户会话信息可以缓存
   - 文章统计信息可以定期更新缓存

---

这个数据库设计为Medium风格的多人博客系统提供了完整的数据存储方案，支持用户管理、内容创作、社交互动等核心功能，同时考虑了性能优化和未来的扩展需求。