export function isEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim())
}

export function isPincode(s: string): boolean {
  return /^\d{6}$/.test(s.trim())
}

export function required(s: string): boolean {
  return s.trim().length > 0
}

export function validateCheckout(input: {
  name: string
  email: string
  address: string
  city: string
  pincode: string
}): Record<string, string> {
  const errors: Record<string, string> = {}

  if (!required(input.name)) errors.name = 'Please tell us your full name.'
  if (!isEmail(input.email)) errors.email = 'Please enter a valid email address.'
  if (!required(input.address)) errors.address = 'Please add your street address.'
  if (!required(input.city)) errors.city = 'Please add your city.'
  if (!isPincode(input.pincode)) errors.pincode = 'Please enter a valid 6-digit pincode.'

  return errors
}
