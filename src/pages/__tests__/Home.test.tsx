import { render, screen, waitFor } from '@testing-library/react'
import Home from '../Home'

jest.mock('@/components/Navbar', () => ({
  __esModule: true,
  default: () => <div>Navbar</div>
}))
jest.mock('@/components/SearchBar', () => ({
  __esModule: true,
  default: () => <div>SearchBar</div>
}))
jest.mock('@/components/MerchantCard', () => ({
  __esModule: true,
  default: ({ merchant }: any) => <div>{merchant.name}</div>
}))

const getMerchantsMock = jest.fn()

jest.mock('@/services/merchants', () => ({
  merchantsAPI: {
    getMerchants: (...args: any[]) => getMerchantsMock(...args)
  }
}))

describe('Home 商户加载', () => {
  beforeEach(() => {
    getMerchantsMock.mockReset()
  })

  it('正常加载商户列表', async () => {
    getMerchantsMock.mockResolvedValue({
      success: true,
      data: {
        merchants: [{ _id: '1', name: '蓝海餐厅' }],
        pagination: { page: 1, limit: 6, total: 1, pages: 1 }
      }
    })

    render(<Home />)

    await waitFor(() => {
      expect(screen.getByText('蓝海餐厅')).toBeInTheDocument()
    })
  })

  it('网络异常时展示友好错误', async () => {
    getMerchantsMock.mockRejectedValue(new Error('请求超时，请稍后重试'))

    render(<Home />)

    await waitFor(() => {
      expect(screen.getByText('加载商户失败：请求超时，请稍后重试')).toBeInTheDocument()
    })
  })

  it('空数据时展示空态文案', async () => {
    getMerchantsMock.mockResolvedValue({
      success: true,
      data: {
        merchants: [],
        pagination: { page: 1, limit: 6, total: 0, pages: 0 }
      }
    })

    render(<Home />)

    await waitFor(() => {
      expect(screen.getByText('暂无商户数据')).toBeInTheDocument()
    })
  })

  it('权限不足时展示错误提示', async () => {
    getMerchantsMock.mockRejectedValue(new Error('权限不足'))

    render(<Home />)

    await waitFor(() => {
      expect(screen.getByText('加载商户失败：权限不足')).toBeInTheDocument()
    })
  })
})
