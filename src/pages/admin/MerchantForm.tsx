import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { merchantsAPI, MerchantInput } from '@/services/merchants'

const CATEGORIES = ['餐饮', '购物', '娱乐', '美容', '健身', '教育', '医疗', '其他']
const DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

export default function MerchantForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEdit = !!id

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState<MerchantInput>({
    name: '',
    category: CATEGORIES[0],
    address: '',
    phone: '',
    location: {
      type: 'Point',
      coordinates: [116.40, 39.90] // Default to Beijing
    },
    businessHours: DAYS.map(day => ({
      day,
      open: '09:00',
      close: '22:00'
    }))
  })

  useEffect(() => {
    if (isEdit) {
      loadMerchant()
    }
  }, [id])

  const loadMerchant = async () => {
    try {
      setLoading(true)
      const response = await merchantsAPI.getMerchantDetail(id!)
      if (response.success) {
        const m = response.data.merchant
        setFormData({
          name: m.name,
          category: m.category,
          address: m.address,
          phone: m.phone,
          location: m.location,
          businessHours: m.businessHours
        })
      }
    } catch (err) {
      setError('加载商户信息失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isEdit) {
        await merchantsAPI.updateMerchant(id!, formData)
      } else {
        await merchantsAPI.createMerchant(formData)
      }
      navigate('/admin/merchants')
    } catch (err) {
      setError(isEdit ? '更新失败' : '创建失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCoordinateChange = (index: number, value: string) => {
    const newCoords = [...formData.location.coordinates] as [number, number]
    newCoords[index] = parseFloat(value) || 0
    setFormData({
      ...formData,
      location: { ...formData.location, coordinates: newCoords }
    })
  }

  const handleHourChange = (index: number, field: 'open' | 'close', value: string) => {
    const newHours = [...formData.businessHours]
    newHours[index] = { ...newHours[index], [field]: value }
    setFormData({ ...formData, businessHours: newHours })
  }

  if (loading && isEdit) return <div>加载中...</div>

  return (
    <div className="bg-white shadow rounded-lg p-6 max-w-4xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">
        {isEdit ? '编辑商户' : '添加商户'}
      </h1>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded mb-4">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">商户名称</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">分类</label>
            <select
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value})}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2"
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">地址</label>
            <input
              type="text"
              required
              value={formData.address}
              onChange={e => setFormData({...formData, address: e.target.value})}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">电话</label>
            <input
              type="text"
              required
              value={formData.phone}
              onChange={e => setFormData({...formData, phone: e.target.value})}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">经度</label>
            <input
              type="number"
              step="0.000001"
              required
              value={formData.location.coordinates[0]}
              onChange={e => handleCoordinateChange(0, e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">纬度</label>
            <input
              type="number"
              step="0.000001"
              required
              value={formData.location.coordinates[1]}
              onChange={e => handleCoordinateChange(1, e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">营业时间</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {formData.businessHours.map((hour, idx) => (
              <div key={hour.day} className="flex items-center space-x-2">
                <span className="w-12 text-sm text-gray-600">{hour.day}</span>
                <input
                  type="time"
                  value={hour.open}
                  onChange={e => handleHourChange(idx, 'open', e.target.value)}
                  className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-1"
                />
                <span>-</span>
                <input
                  type="time"
                  value={hour.close}
                  onChange={e => handleHourChange(idx, 'close', e.target.value)}
                  className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-1"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/admin/merchants')}
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? '保存中...' : '保存'}
          </button>
        </div>
      </form>
    </div>
  )
}
