import { useEffect, useMemo, useState } from 'react'
import { categoriesAPI, Category, CategoryRelation } from '@/services/categories'
import { merchantsAPI, Merchant } from '@/services/merchants'

export default function CategoryRelations() {
  const [categories, setCategories] = useState<Category[]>([])
  const [relations, setRelations] = useState<CategoryRelation[]>([])
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [categoryName, setCategoryName] = useState('')
  const [parentId, setParentId] = useState('')
  const [selectedMerchant, setSelectedMerchant] = useState('')
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([])

  const groupedByMerchant = useMemo(() => {
    return relations.reduce<Record<string, { merchantName: string; categories: string[] }>>((acc, row) => {
      const merchantId = row.merchantId._id
      if (!acc[merchantId]) acc[merchantId] = { merchantName: row.merchantId.name, categories: [] }
      acc[merchantId].categories.push(row.categoryId.name)
      return acc
    }, {})
  }, [relations])

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')
      const [categoryRes, relationRes, merchantRes] = await Promise.all([
        categoriesAPI.getCategories(),
        categoriesAPI.getRelations(),
        merchantsAPI.getMerchants({ limit: 100 })
      ])
      if (categoryRes.success) setCategories(categoryRes.data)
      if (relationRes.success) setRelations(relationRes.data)
      if (merchantRes.success) setMerchants(merchantRes.data.merchants)
    } catch (err) {
      setError('加载分类关联数据失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!categoryName.trim()) return
    try {
      await categoriesAPI.createCategory({
        name: categoryName.trim(),
        parentId: parentId || null
      })
      setCategoryName('')
      setParentId('')
      await loadData()
    } catch (err) {
      setError('创建分类失败')
    }
  }

  const handleToggleCategory = (id: string) => {
    setSelectedCategoryIds(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id])
  }

  const handleBatchAssign = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedMerchant || selectedCategoryIds.length === 0) return
    try {
      await categoriesAPI.batchAssignRelations({
        merchantId: selectedMerchant,
        categoryIds: selectedCategoryIds
      })
      setSelectedCategoryIds([])
      await loadData()
    } catch (err) {
      setError('批量关联失败')
    }
  }

  const handleRemove = async (merchantId: string, categoryNameToRemove: string) => {
    const targetCategory = categories.find(item => item.name === categoryNameToRemove)
    if (!targetCategory) return
    try {
      await categoriesAPI.removeRelation(merchantId, targetCategory._id)
      await loadData()
    } catch (err) {
      setError('移除关联失败')
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-xl font-semibold text-gray-900">分类关联管理</h1>
        <p className="mt-2 text-sm text-gray-600">建立商家与分类的多对多关系，支持多级分类结构。</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">创建分类</h2>
          <form onSubmit={handleCreateCategory} className="space-y-3">
            <input
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="分类名称"
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">一级分类</option>
              {categories.map(category => (
                <option key={category._id} value={category._id}>
                  {`${'—'.repeat(category.level - 1)}${category.name}`}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              新建分类
            </button>
          </form>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">批量关联商家分类</h2>
          <form onSubmit={handleBatchAssign} className="space-y-3">
            <select
              value={selectedMerchant}
              onChange={(e) => setSelectedMerchant(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">选择商家</option>
              {merchants.map(merchant => (
                <option key={merchant._id} value={merchant._id}>{merchant.name}</option>
              ))}
            </select>

            <div className="max-h-44 overflow-y-auto border border-gray-200 rounded-md p-2 space-y-2">
              {categories.map(category => (
                <label key={category._id} className="flex items-center text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={selectedCategoryIds.includes(category._id)}
                    onChange={() => handleToggleCategory(category._id)}
                    className="mr-2"
                  />
                  {`${'—'.repeat(category.level - 1)}${category.name}`}
                </label>
              ))}
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              批量关联
            </button>
          </form>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">关联关系可视化</h2>
        {loading ? (
          <p className="text-gray-500">加载中...</p>
        ) : Object.keys(groupedByMerchant).length === 0 ? (
          <p className="text-gray-500">暂无关联数据</p>
        ) : (
          <div className="space-y-4">
            {Object.entries(groupedByMerchant).map(([merchantId, info]) => (
              <div key={merchantId} className="border border-gray-200 rounded-lg p-4">
                <p className="font-medium text-gray-900 mb-2">{info.merchantName}</p>
                <div className="flex flex-wrap gap-2">
                  {info.categories.map(categoryNameValue => (
                    <button
                      key={`${merchantId}-${categoryNameValue}`}
                      onClick={() => handleRemove(merchantId, categoryNameValue)}
                      className="px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-800 hover:bg-red-100 hover:text-red-700"
                    >
                      {categoryNameValue} ×
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
