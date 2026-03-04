import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import StarRating from './StarRating'
import { MapPinIcon, PhoneIcon } from '@heroicons/react/24/outline'

const MERCHANT_IMAGE_MAP: Record<string, string> = {
  蓝海餐厅: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
  星光健身中心: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=80',
  美好生活超市: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
  阳光教育中心: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80',
  悦美美容院: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=900&q=80',
  家庭医疗诊所: 'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=900&q=80',
  山水风景区: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
  云栖精品酒店: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80'
}

const CATEGORY_IMAGE_MAP: Record<string, string> = {
  餐饮: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
  健身: 'https://images.unsplash.com/photo-1571019613914-85f342c55f1c?auto=format&fit=crop&w=900&q=80',
  购物: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=900&q=80',
  教育: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80',
  美容: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80',
  医疗: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80',
  娱乐: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=900&q=80',
  其他: 'https://images.unsplash.com/photo-1496417263034-38ec4f0b665a?auto=format&fit=crop&w=900&q=80'
}

interface MerchantCardProps {
  merchant: {
    _id: string
    name: string
    category: string
    address: string
    phone: string
    avgRating: number
    reviewCount: number
    imageUrl?: string
  }
}

export default function MerchantCard({ merchant }: MerchantCardProps) {
  const [imageLoading, setImageLoading] = useState(true)
  const [imageError, setImageError] = useState(false)
  const imageSrc = useMemo(() => {
    if (merchant.imageUrl) return merchant.imageUrl
    return MERCHANT_IMAGE_MAP[merchant.name] || CATEGORY_IMAGE_MAP[merchant.category] || 'https://images.unsplash.com/photo-1521790797524-b2497295b8a0?auto=format&fit=crop&w=900&q=80'
  }, [merchant.category, merchant.imageUrl, merchant.name])

  return (
    <Link
      to={`/merchant/${merchant._id}`}
      className="block bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden"
    >
      <div className="relative aspect-square bg-gray-100">
        {!imageError && (
          <img
            src={imageSrc}
            alt={merchant.name}
            loading="lazy"
            className="w-full h-full object-cover"
            onLoad={() => setImageLoading(false)}
            onError={() => {
              setImageError(true)
              setImageLoading(false)
            }}
          />
        )}
        {imageLoading && (
          <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-gray-200 to-gray-100" />
        )}
        {imageError && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 text-lg font-semibold">
            {merchant.category}
          </div>
        )}
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
            {merchant.name}
          </h3>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 ml-2 flex-shrink-0">
            {merchant.category}
          </span>
        </div>
        
        <div className="flex items-center mb-3">
          <StarRating rating={merchant.avgRating} readonly size="sm" />
          <span className="ml-2 text-sm text-gray-500">
            ({merchant.reviewCount} 条评价)
          </span>
        </div>
        
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center">
            <MapPinIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="line-clamp-1">{merchant.address}</span>
          </div>
          <div className="flex items-center">
            <PhoneIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span>{merchant.phone}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
