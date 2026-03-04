import { render, screen, fireEvent } from '@testing-library/react'
import StarRating from '../StarRating'

describe('StarRating', () => {
  it('renders the correct number of stars', () => {
    render(<StarRating rating={3} />)
    const stars = screen.getAllByRole('button')
    expect(stars).toHaveLength(5)
  })

  it('displays the correct rating', () => {
    render(<StarRating rating={4.5} />)
    expect(screen.getByText('4.5')).toBeInTheDocument()
  })

  it('calls onRatingChange when a star is clicked', () => {
    const mockOnRatingChange = jest.fn()
    render(<StarRating rating={0} onRatingChange={mockOnRatingChange} />)
    
    const stars = screen.getAllByRole('button')
    fireEvent.click(stars[2])
    
    expect(mockOnRatingChange).toHaveBeenCalledWith(3)
  })

  it('does not call onRatingChange when readonly', () => {
    const mockOnRatingChange = jest.fn()
    render(<StarRating rating={2} onRatingChange={mockOnRatingChange} readonly />)
    
    const stars = screen.getAllByRole('button')
    fireEvent.click(stars[4])
    
    expect(mockOnRatingChange).not.toHaveBeenCalled()
  })

  it('applies correct size classes', () => {
    const { container } = render(<StarRating rating={3} size="lg" />)
    const stars = container.querySelectorAll('button')
    stars.forEach(star => {
      expect(star).toHaveClass('w-6', 'h-6')
    })
  })
})