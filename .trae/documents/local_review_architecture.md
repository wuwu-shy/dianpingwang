## 1. Architecture design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend]
    B --> C[REST API]
    C --> D[Express Backend]
    D --> E[MongoDB Database]
    D --> F[JWT Service]
    D --> G[File Upload Service]
    
    subgraph "Frontend Layer"
        B
    end
    
    subgraph "Backend Layer"
        C
        D
        F
        G
    end
    
    subgraph "Data Layer"
        E
    end
```

## 2. Technology Description
- Frontend: React@18 + TypeScript + Vite + TailwindCSS
- Initialization Tool: vite-init
- Backend: Node.js@18 + Express@4 + TypeScript
- Database: MongoDB@6
- Authentication: JWT (jsonwebtoken)
- File Upload: Multer + Sharp (图片处理)
- Testing: Jest + React Testing Library (前端) + Mocha (后端)
- API Documentation: Swagger/OpenAPI

## 3. Route definitions

| Route | Purpose |
|-------|---------|
| / | 首页，展示搜索和推荐商户 |
| /search | 搜索结果页，展示筛选后的商户列表 |
| /merchant/:id | 商户详情页，展示商户信息和评价 |
| /write-review/:merchantId | 写评价页面，提交评分和评论 |
| /profile | 个人中心，管理个人信息和评价 |
| /my-reviews | 我的评价列表页面 |
| /login | 用户登录页面 |
| /register | 用户注册页面 |

## 4. API definitions

### 4.1 Authentication APIs

**用户注册**
```
POST /api/auth/register
```

Request:
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | true | 用户邮箱 |
| password | string | true | 密码(6-20位) |
| username | string | true | 用户名 |

Response:
```json
{
  "success": true,
  "data": {
    "userId": "string",
    "token": "jwt_token_string"
  }
}
```

**用户登录**
```
POST /api/auth/login
```

Request:
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | true | 用户邮箱 |
| password | string | true | 密码 |

### 4.2 Merchant APIs

**获取商户列表**
```
GET /api/merchants
```

Query Parameters:
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| keyword | string | false | 搜索关键词 |
| category | string | false | 分类筛选 |
| location | string | false | 地区筛选 |
| page | number | false | 页码，默认1 |
| limit | number | false | 每页数量，默认20 |

**获取商户详情**
```
GET /api/merchants/:id
```

### 4.3 Review APIs

**提交评价**
```
POST /api/reviews
```

Request Headers:
```
Authorization: Bearer jwt_token
```

Request Body:
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| merchantId | string | true | 商户ID |
| rating | number | true | 评分(1-5) |
| content | string | true | 评价内容 |
| images | array | false | 图片文件数组 |

**获取用户评价**
```
GET /api/reviews/my-reviews
```

## 5. Server architecture diagram

```mermaid
graph TD
    A[Client Request] --> B[Rate Limiter]
    B --> C[Auth Middleware]
    C --> D[Validation Layer]
    D --> E[Controller Layer]
    E --> F[Service Layer]
    F --> G[Repository Layer]
    G --> H[(MongoDB)]
    
    subgraph "Express Server"
        B
        C
        D
        E
        F
        G
    end
    
    E --> I[Error Handler]
    F --> J[File Service]
    J --> K[File Storage]
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
    USER ||--o{ REVIEW : writes
    MERCHANT ||--o{ REVIEW : receives
    USER {
        string _id PK
        string email UK
        string username
        string passwordHash
        date createdAt
        date updatedAt
    }
    MERCHANT {
        string _id PK
        string name
        string category
        string address
        string phone
        object location
        array businessHours
        float avgRating
        int reviewCount
        date createdAt
    }
    REVIEW {
        string _id PK
        string userId FK
        string merchantId FK
        int rating
        string content
        array images
        date createdAt
        date updatedAt
    }
```

### 6.2 Data Definition Language

**用户表 (users)**
```javascript
{
  _id: ObjectId,
  email: String, // 唯一索引
  username: String,
  passwordHash: String,
  createdAt: Date,
  updatedAt: Date
}
```

**商户表 (merchants)**
```javascript
{
  _id: ObjectId,
  name: String,
  category: String, // 餐饮、购物、娱乐等
  address: String,
  phone: String,
  location: {
    type: { type: String, enum: ['Point'] },
    coordinates: [Number] // [经度, 纬度]
  },
  businessHours: [{
    day: String, // 周一、周二...
    open: String, // 09:00
    close: String // 22:00
  }],
  avgRating: Number, // 平均评分
  reviewCount: Number, // 评价数量
  createdAt: Date
}
```

**评价表 (reviews)**
```javascript
{
  _id: ObjectId,
  userId: ObjectId, // 引用users
  merchantId: ObjectId, // 引用merchants
  rating: Number, // 1-5
  content: String, // 评价内容
  images: [String], // 图片URL数组
  createdAt: Date,
  updatedAt: Date
}
```

**索引配置**
```javascript
// 用户表索引
db.users.createIndex({ email: 1 }, { unique: true })

// 商户表索引
db.merchants.createIndex({ location: '2dsphere' })
db.merchants.createIndex({ category: 1 })
db.merchants.createIndex({ avgRating: -1 })

// 评价表索引
db.reviews.createIndex({ merchantId: 1, createdAt: -1 })
db.reviews.createIndex({ userId: 1, createdAt: -1 })
```