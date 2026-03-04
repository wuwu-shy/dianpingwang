// MongoDB初始化脚本
db = db.getSiblingDB('local-review');

// 创建索引
db.users.createIndex({ email: 1 }, { unique: true });
db.merchants.createIndex({ location: '2dsphere' });
db.merchants.createIndex({ category: 1 });
db.merchants.createIndex({ avgRating: -1 });
db.merchants.createIndex({ name: 'text', address: 'text' });
db.reviews.createIndex({ merchantId: 1, createdAt: -1 });
db.reviews.createIndex({ userId: 1, createdAt: -1 });

// 插入示例商户数据
const sampleMerchants = [
  {
    name: '海底捞火锅',
    category: '餐饮',
    address: '北京市朝阳区建国门外大街1号',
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
      { day: '周六', open: '09:30', close: '23:00' },
      { day: '周日', open: '09:30', close: '22:00' }
    ],
    avgRating: 4.5,
    reviewCount: 128,
    createdAt: new Date()
  },
  {
    name: '星巴克咖啡',
    category: '餐饮',
    address: '上海市黄浦区南京东路123号',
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
      { day: '周六', open: '07:00', close: '23:00' },
      { day: '周日', open: '07:00', close: '22:00' }
    ],
    avgRating: 4.2,
    reviewCount: 89,
    createdAt: new Date()
  },
  {
    name: '优衣库',
    category: '购物',
    address: '广州市天河区天河路456号',
    phone: '020-11223344',
    location: {
      type: 'Point',
      coordinates: [113.2806, 23.1252]
    },
    businessHours: [
      { day: '周一', open: '10:00', close: '22:00' },
      { day: '周二', open: '10:00', close: '22:00' },
      { day: '周三', open: '10:00', close: '22:00' },
      { day: '周四', open: '10:00', close: '22:00' },
      { day: '周五', open: '10:00', close: '22:30' },
      { day: '周六', open: '09:30', close: '22:30' },
      { day: '周日', open: '09:30', close: '22:00' }
    ],
    avgRating: 4.0,
    reviewCount: 67,
    createdAt: new Date()
  },
  {
    name: '万达影城',
    category: '娱乐',
    address: '深圳市南山区深南大道789号',
    phone: '0755-55667788',
    location: {
      type: 'Point',
      coordinates: [114.0579, 22.5431]
    },
    businessHours: [
      { day: '周一', open: '10:00', close: '24:00' },
      { day: '周二', open: '10:00', close: '24:00' },
      { day: '周三', open: '10:00', close: '24:00' },
      { day: '周四', open: '10:00', close: '24:00' },
      { day: '周五', open: '10:00', close: '02:00' },
      { day: '周六', open: '09:00', close: '02:00' },
      { day: '周日', open: '09:00', close: '24:00' }
    ],
    avgRating: 4.3,
    reviewCount: 156,
    createdAt: new Date()
  },
  {
    name: '美丽田园SPA',
    category: '美容',
    address: '杭州市西湖区文三路321号',
    phone: '0571-99887766',
    location: {
      type: 'Point',
      coordinates: [120.1551, 30.2741]
    },
    businessHours: [
      { day: '周一', open: '09:00', close: '21:00' },
      { day: '周二', open: '09:00', close: '21:00' },
      { day: '周三', open: '09:00', close: '21:00' },
      { day: '周四', open: '09:00', close: '21:00' },
      { day: '周五', open: '09:00', close: '22:00' },
      { day: '周六', open: '08:30', close: '22:00' },
      { day: '周日', open: '08:30', close: '21:00' }
    ],
    avgRating: 4.6,
    reviewCount: 93,
    createdAt: new Date()
  }
];

// 插入数据
db.merchants.insertMany(sampleMerchants);

print('MongoDB初始化完成！');
print('已创建索引和示例商户数据');