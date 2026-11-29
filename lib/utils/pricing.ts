export const COUPON_CODE = 'AMURE10'

export function discountFor(subtotal: number, coupon: string | null): number {
  return coupon === COUPON_CODE ? Math.round(subtotal * 0.1) : 0
}

export function totalFor(subtotal: number, coupon: string | null): number {
  return subtotal - discountFor(subtotal, coupon)
}
