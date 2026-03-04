import Merchant from '../models/Merchant'

const initialMerchants = [
  {
    name: '蓝海餐厅',
    category: '餐饮',
    address: '海港路88号',
    phone: '010-88886666',
    location: { type: 'Point', coordinates: [116.397, 39.908] },
    businessHours: [
      { day: '周一', open: '09:00', close: '22:00' },
      { day: '周二', open: '09:00', close: '22:00' },
      { day: '周三', open: '09:00', close: '22:00' },
      { day: '周四', open: '09:00', close: '22:00' },
      { day: '周五', open: '09:00', close: '23:00' },
      { day: '周六', open: '10:00', close: '23:00' },
      { day: '周日', open: '10:00', close: '22:00' }
    ],
    avgRating: 4.5,
    reviewCount: 128
  },
  {
    name: '星光健身中心',
    category: '健身',
    address: '阳光大道100号',
    phone: '010-66668888',
    location: { type: 'Point', coordinates: [116.41, 39.92] },
    businessHours: [
      { day: '周一', open: '07:00', close: '22:00' },
      { day: '周二', open: '07:00', close: '22:00' },
      { day: '周三', open: '07:00', close: '22:00' },
      { day: '周四', open: '07:00', close: '22:00' },
      { day: '周五', open: '07:00', close: '22:00' },
      { day: '周六', open: '09:00', close: '21:00' },
      { day: '周日', open: '09:00', close: '21:00' }
    ],
    avgRating: 4.2,
    reviewCount: 86
  },
  {
    name: '美好生活超市',
    category: '购物',
    address: '春天路5号',
    phone: '010-12345678',
    location: { type: 'Point', coordinates: [116.38, 39.90] },
    businessHours: [
      { day: '周一', open: '08:00', close: '22:00' },
      { day: '周二', open: '08:00', close: '22:00' },
      { day: '周三', open: '08:00', close: '22:00' },
      { day: '周四', open: '08:00', close: '22:00' },
      { day: '周五', open: '08:00', close: '22:00' },
      { day: '周六', open: '08:00', close: '22:00' },
      { day: '周日', open: '09:00', close: '21:00' }
    ],
    avgRating: 4.0,
    reviewCount: 45
  },
  {
    name: '阳光教育中心',
    category: '教育',
    address: '学习路20号',
    phone: '010-90909090',
    location: { type: 'Point', coordinates: [116.42, 39.93] },
    businessHours: [
      { day: '周一', open: '09:00', close: '20:00' },
      { day: '周二', open: '09:00', close: '20:00' },
      { day: '周三', open: '09:00', close: '20:00' },
      { day: '周四', open: '09:00', close: '20:00' },
      { day: '周五', open: '09:00', close: '20:00' }
    ],
    avgRating: 4.3,
    reviewCount: 60
  },
  {
    name: '悦美美容院',
    category: '美容',
    address: '美丽街3号',
    phone: '010-77778888',
    location: { type: 'Point', coordinates: [116.40, 39.91] },
    businessHours: [
      { day: '周一', open: '10:00', close: '21:00' },
      { day: '周二', open: '10:00', close: '21:00' },
      { day: '周三', open: '10:00', close: '21:00' },
      { day: '周四', open: '10:00', close: '21:00' },
      { day: '周五', open: '10:00', close: '21:00' },
      { day: '周六', open: '10:00', close: '22:00' },
      { day: '周日', open: '10:00', close: '20:00' }
    ],
    avgRating: 4.6,
    reviewCount: 99
  },
  {
    name: '家庭医疗诊所',
    category: '医疗',
    address: '健康路12号',
    phone: '010-55557777',
    location: { type: 'Point', coordinates: [116.39, 39.89] },
    businessHours: [
      { day: '周一', open: '09:00', close: '18:00' },
      { day: '周二', open: '09:00', close: '18:00' },
      { day: '周三', open: '09:00', close: '18:00' },
      { day: '周四', open: '09:00', close: '18:00' },
      { day: '周五', open: '09:00', close: '18:00' }
    ],
    avgRating: 4.1,
    reviewCount: 30
  },
  {
    name: '山水风景区',
    category: '娱乐',
    address: '湖景路66号',
    phone: '010-33221100',
    location: { type: 'Point', coordinates: [116.36, 39.94] },
    businessHours: [
      { day: '周一', open: '08:30', close: '20:00' },
      { day: '周二', open: '08:30', close: '20:00' },
      { day: '周三', open: '08:30', close: '20:00' },
      { day: '周四', open: '08:30', close: '20:00' },
      { day: '周五', open: '08:30', close: '20:00' },
      { day: '周六', open: '08:00', close: '21:00' },
      { day: '周日', open: '08:00', close: '21:00' }
    ],
    avgRating: 4.7,
    reviewCount: 142
  },
  {
    name: '云栖精品酒店',
    category: '其他',
    address: '滨河路18号',
    phone: '010-66550011',
    location: { type: 'Point', coordinates: [116.43, 39.9] },
    businessHours: [
      { day: '周一', open: '00:00', close: '23:59' },
      { day: '周二', open: '00:00', close: '23:59' },
      { day: '周三', open: '00:00', close: '23:59' },
      { day: '周四', open: '00:00', close: '23:59' },
      { day: '周五', open: '00:00', close: '23:59' },
      { day: '周六', open: '00:00', close: '23:59' },
      { day: '周日', open: '00:00', close: '23:59' }
    ],
    avgRating: 4.4,
    reviewCount: 76
  }
]

export const seedMerchants = async (): Promise<void> => {
  const count = await Merchant.countDocuments()
  if (count > 0) return
  await Merchant.insertMany(initialMerchants)
  console.log(`Seeded ${initialMerchants.length} merchants`)
}

export const previewMerchants = initialMerchants.map((m, idx) => ({
  _id: `seed-${idx + 1}`,
  ...m,
}))
