import { reviews } from '../../data/reviews'
import type { Review } from '../../types'

export async function getReviews(productSlug?: string): Promise<Review[]> {
  return productSlug ? reviews.filter((review) => review.productSlug === productSlug) : [...reviews]
}
