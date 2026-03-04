import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { merchantsAPI, Merchant } from '@/services/merchants'
import { PlusIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline'

export default function MerchantList() {
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    loadMerchants()
  }, [])

  const loadMerchants = async () => {
    try {
      setLoading(true)
      const response = await merchantsAPI.getMerchants({ limit: 100 }) // 获取所有商户
      if (response.success) {
        setMerchants(response.data.merchants)
      }
    } catch (err) {
      setError('加载商户失败')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('确定要删除这个商户吗？')) return

    try {
      await merchantsAPI.deleteMerchant(id)
      setMerchants(merchants.filter(m => m._id !== id))
    } catch (err) {
      setError('删除商户失败')
    }
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-xl font-semibold text-gray-900">商户列表</h1>
          <p className="mt-2 text-sm text-gray-700">
            管理系统中的所有商户信息。
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <Link
            to="/admin/merchants/new"
            className="inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:w-auto"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            添加商户
          </Link>
        </div>
      </div>
      
      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="mt-8 flex flex-col">
        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                      名称
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      分类
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      地址
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      评分
                    </th>
                    <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                      <span className="sr-only">操作</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-gray-500">加载中...</td>
                    </tr>
                  ) : merchants.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-gray-500">暂无商户</td>
                    </tr>
                  ) : (
                    merchants.map((merchant) => (
                      <tr key={merchant._id}>
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                          {merchant.name}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{merchant.category}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{merchant.address}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{merchant.avgRating} ({merchant.reviewCount})</td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                          <Link
                            to={`/admin/merchants/${merchant._id}/edit`}
                            className="text-blue-600 hover:text-blue-900 mr-4"
                          >
                            <PencilSquareIcon className="h-5 w-5 inline" />
                            <span className="sr-only">编辑</span>
                          </Link>
                          <button
                            onClick={() => handleDelete(merchant._id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <TrashIcon className="h-5 w-5 inline" />
                            <span className="sr-only">删除</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
