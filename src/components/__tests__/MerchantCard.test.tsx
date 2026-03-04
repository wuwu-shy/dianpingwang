import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import MerchantCard from '../MerchantCard'

const mockMerchant = {
  _id: '1',
  name: '测试商户',
  category: '餐饮',
  address: '测试地址123号',
  phone: '123-456-7890',
  avgRating: 4.5,
  reviewCount: 10
}

describe('MerchantCard', () => {
  const renderCard = (merchant = mockMerchant) =>
    render(
      <MemoryRouter>
        <MerchantCard merchant={merchant} />
      </MemoryRouter>
    )

  it('renders merchant information correctly', () => {
    renderCard()
    
    expect(screen.getByText('测试商户')).toBeInTheDocument()
    expect(screen.getByText('餐饮')).toBeInTheDocument()
    expect(screen.getByText('测试地址123号')).toBeInTheDocument()
    expect(screen.getByText('123-456-7890')).toBeInTheDocument()
    expect(screen.getByText('(10 条评价)')).toBeInTheDocument()
  })

  it('renders star rating', () => {
    renderCard()
    
    const stars = screen.getAllByRole('button')
    expect(stars).toHaveLength(5)
    expect(screen.getByText('4.5')).toBeInTheDocument()
  })

  it('has correct link to merchant detail', () => {
    renderCard()
    
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/merchant/1')
  })

  it('handles long merchant names', () => {
    const longNameMerchant = {
      ...mockMerchant,
      name: '这是一个非常非常长的商户名称，需要测试文本截断功能'
    }
    
    renderCard(longNameMerchant)
    expect(screen.getByText(longNameMerchant.name)).toBeInTheDocument()
  })
})
