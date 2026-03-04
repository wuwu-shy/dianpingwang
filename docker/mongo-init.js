// MongoDB初始化脚本
db = db.getSiblingDB('local-review');

// 创建用户
db.createUser({
  user: 'localuser',
  pwd: 'localpass123',
  roles: [
    {
      role: 'readWrite',
      db: 'local-review'
    }
  ]
});

// 创建索引
db.users.createIndex({ email: 1 }, { unique: true });
db.merchants.createIndex({ location: '2dsphere' });
db.merchants.createIndex({ category: 1 });
db.merchants.createIndex({ avgRating: -1 });
db.merchants.createIndex({ name: 'text', address: 'text' });
db.reviews.createIndex({ merchantId: 1, createdAt: -1 });
db.reviews.createIndex({ userId: 1, createdAt: -1 });

// 插入示例商户数据
db.merchants.insertMany([
  {
    name: '海底捞火锅',
    category: '餐饮',
    address: '北京市朝阳区建国路88号',
    phone: '010-12345678',
    location: {
      type: 'Point',
      coordinates: [116.4074, 39.9042]
    },
    businessHours: [
      { day: '周一', open: '10:00', close: '22:00' },
      { day: '周二', open: '10:00', close: '22:00' },
      { day: '周三', open: '10:00', close: '22:00' },
      { day: '周四', open: '10:00', close: '22:00' },
      { day: '周五', open: '10:00', close: '23:00' },
      { day: '周六', open: '10:00', close: '23:00' },
      { day: '周日', open: '10:00', close: '22:00' }
    ],
    avgRating: 4.5,
    reviewCount: 25,
    createdAt: new Date()
  },
  {
    name: '星巴克咖啡',
    category: '餐饮',
    address: '上海市浦东新区陆家嘴环路1000号',
    phone: '021-87654321',
    location: {
      type: 'Point',
      coordinates: [121.4737, 31.2304]
    },
    businessHours: [
      { day: '周一', open: '07:00', close: '22:00' },
      { day: '周二', open: '07:00', close: '22:00' },
      { day: '周三', open: '07:00', close: '22:00' },
      { day: '周四', open: '07:00', close: '22:00' },
      { day: '周五', open: '07:00', close: '23:00' },
      { day: '周六', open: '08:00', close: '23:00' },
      { day: '周日', open: '08:00', close: '22:00' }
    ],
    avgRating: 4.2,
    reviewCount: 18,
    createdAt: new Date()
  },
  {
    name: '永辉超市',
    category: '购物',
    address: '广州市天河区天河路208号',
    phone: '020-11223344',
    location: {
      type: 'Point',
      coordinates: [113.2806, 23.1252]
    },
    businessHours: [
      { day: '周一', open: '08:00', close: '22:00' },
      { day: '周二', open: '08:00', close: '22:00' },
      { day: '周三', open: '08:00', close: '22:00' },
      { day: '周四', open: '08:00', close: '22:00' },
      { day: '周五', open: '08:00', close: '22:00' },
      { day: '周六', open: '08:00', close: '22:00' },
      { day: '周日', open: '08:00', close: '22:00' }
    ],
    avgRating: 4.0,
    reviewCount: 12,
    createdAt: new Date()
  }
]);

print('数据库初始化完成！');