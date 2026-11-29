import type { Order, OrderItem } from '../types'
import { products } from './products'

type OrderSeed = Omit<Order, 'subtotal' | 'discount' | 'total'>

function item(slug: string, quantity: number, size?: string, colour?: OrderItem['colour']): OrderItem {
  const product = products.find((entry) => entry.slug === slug)
  if (!product) throw new Error(`Unknown product slug: ${slug}`)

  return {
    slug: product.slug,
    name: product.name,
    quantity,
    price: product.price,
    size: size ?? product.sizes[0] ?? 'Standard',
    colour: colour ?? product.colourways[0] ?? 'sage',
    seed: product.seed,
  }
}

function buildOrder(input: OrderSeed): Order {
  const subtotal = input.items.reduce((sum, entry) => sum + entry.price * entry.quantity, 0)
  const discount = input.coupon === 'AMURE10' ? Math.round(subtotal * 0.1) : 0
  return { ...input, subtotal, discount, total: subtotal - discount }
}

export const orders: Order[] = [
  buildOrder({
    id: 'AM-2601',
    customer: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    items: [
      item('sage-ripple-coasters', 2, 'Round · 9 cm', 'sage'),
      item('sage-swirl-vanity-tray', 1, 'Medium', 'cookie'),
    ],
    status: 'delivered',
    placedAt: '2026-01-08T09:12:00.000Z',
    address: '42, Carter Road, Bandra West',
    city: 'Mumbai',
    pincode: '400050',
    delivery: 'Standard · 5–7 days',
  }),
  buildOrder({
    id: 'AM-2602',
    customer: 'Diya Iyer',
    email: 'diya.iyer@example.com',
    items: [
      item('meenakari-resin-studs', 2, 'One size', 'sage'),
      item('brooklyn-petal-earrings', 1, 'One size', 'brooklyn'),
    ],
    status: 'delivered',
    placedAt: '2026-01-14T12:40:00.000Z',
    address: '18, 12th Main, Indiranagar',
    city: 'Bengaluru',
    pincode: '560038',
    delivery: 'Standard · 4–6 days',
    coupon: 'AMURE10',
  }),
  buildOrder({
    id: 'AM-2603',
    customer: 'Rohan Kapoor',
    email: 'rohan.kapoor@example.com',
    items: [
      item('kadam-leaf-serving-tray', 1, 'Large', 'sage'),
      item('hickory-river-platter', 1, 'Large', 'hickory'),
    ],
    status: 'shipped',
    placedAt: '2026-01-22T06:25:00.000Z',
    address: '7, Block C, Defence Colony',
    city: 'Delhi',
    pincode: '110024',
    delivery: 'Express · 2–3 days',
  }),
  buildOrder({
    id: 'AM-2604',
    customer: 'Ananya Rao',
    email: 'ananya.rao@example.com',
    items: [
      item('aakash-resin-wall-clock', 1, '38 cm', 'sage'),
      item('sage-ripple-coasters', 1, 'Square · 10 cm', 'cookie'),
    ],
    status: 'in production',
    placedAt: '2026-02-03T14:05:00.000Z',
    address: '31, Road No. 12, Banjara Hills',
    city: 'Hyderabad',
    pincode: '500034',
    delivery: 'Made to order · 10–14 days',
  }),
  buildOrder({
    id: 'AM-2605',
    customer: 'Kabir Shah',
    email: 'kabir.shah@example.com',
    items: [
      item('brooklyn-marble-coasters', 1, 'Square · 10 cm', 'brooklyn'),
      item('brooklyn-grid-catchall-tray', 1, 'Medium', 'sage'),
      item('cookie-cinnamon-coasters', 1, 'Round · 9 cm', 'cookie'),
    ],
    status: 'paid',
    placedAt: '2026-02-11T10:18:00.000Z',
    address: '9, Shashinagar, Satellite',
    city: 'Ahmedabad',
    pincode: '380015',
    delivery: 'Standard · 5–7 days',
  }),
  buildOrder({
    id: 'AM-2606',
    customer: 'Meera Nair',
    email: 'meera.nair@example.com',
    items: [
      item('first-bloom-paperweight', 1, 'Medium', 'sage'),
      item('monsoon-memories-keepsake', 1, 'Small', 'brooklyn'),
    ],
    status: 'delivered',
    placedAt: '2026-02-18T16:32:00.000Z',
    address: '14, Penta Menaka Road, Marine Drive',
    city: 'Kochi',
    pincode: '682016',
    delivery: 'Standard · 4–6 days',
    coupon: 'AMURE10',
  }),
  buildOrder({
    id: 'AM-2607',
    customer: 'Vikram Singh',
    email: 'vikram.singh@example.com',
    items: [
      item('hickory-horizon-bowl', 1, 'Medium', 'hickory'),
      item('hickory-sunburst-coasters', 1, 'Square · 10 cm', 'cookie'),
    ],
    status: 'shipped',
    placedAt: '2026-02-25T08:47:00.000Z',
    address: '22, Bapu Nagar, JLN Marg',
    city: 'Jaipur',
    pincode: '302015',
    delivery: 'Standard · 5–7 days',
  }),
  buildOrder({
    id: 'AM-2608',
    customer: 'Ishita Gupta',
    email: 'ishita.gupta@example.com',
    items: [
      item('sage-tide-desk-clock', 1, '24 cm', 'sage'),
      item('sage-confetti-pendant', 1, '60 cm chain', 'cookie'),
    ],
    status: 'placed',
    placedAt: '2026-03-02T13:56:00.000Z',
    address: '5, Ballygunge Circular Road',
    city: 'Kolkata',
    pincode: '700019',
    delivery: 'Standard · 5–7 days',
  }),
  buildOrder({
    id: 'AM-2609',
    customer: 'Arjun Reddy',
    email: 'arjun.reddy@example.com',
    items: [
      item('aravalli-resin-vase', 1, 'Large', 'hickory'),
      item('sage-lagoon-wall-art', 1, '60 × 60 cm', 'sage'),
    ],
    status: 'delivered',
    placedAt: '2026-03-09T11:21:00.000Z',
    address: '63, Poes Garden, Gopalapuram',
    city: 'Chennai',
    pincode: '600086',
    delivery: 'White glove · 7–10 days',
  }),
  buildOrder({
    id: 'AM-2610',
    customer: 'Nisha Desai',
    email: 'nisha.desai@example.com',
    items: [
      item('little-lakshmi-trinket-box', 1, 'Medium', 'cookie'),
      item('golden-hour-resin-candle', 1, 'Medium', 'hickory'),
    ],
    status: 'paid',
    placedAt: '2026-03-15T07:44:00.000Z',
    address: '11, Vesu Main Road',
    city: 'Surat',
    pincode: '395007',
    delivery: 'Standard · 4–6 days',
  }),
  buildOrder({
    id: 'AM-2611',
    customer: 'Dev Malhotra',
    email: 'dev.malhotra@example.com',
    items: [
      item('brooklyn-orbit-clock', 1, '45 cm', 'brooklyn'),
      item('cookie-halo-wall-clock', 1, '38 cm', 'cookie'),
    ],
    status: 'in production',
    placedAt: '2026-03-21T15:09:00.000Z',
    address: '8, Koregaon Park Lane',
    city: 'Pune',
    pincode: '411001',
    delivery: 'Made to order · 10–14 days',
    coupon: 'AMURE10',
  }),
  buildOrder({
    id: 'AM-2612',
    customer: 'Tara Bose',
    email: 'tara.bose@example.com',
    items: [item('brooklyn-bloom-centerpiece', 1, 'Large', 'sage')],
    status: 'shipped',
    placedAt: '2026-03-28T09:35:00.000Z',
    address: '17, Gomti Nagar, Sector 4',
    city: 'Lucknow',
    pincode: '226010',
    delivery: 'White glove · 7–10 days',
  }),
  buildOrder({
    id: 'AM-2613',
    customer: 'Rehan Ali',
    email: 'rehan.ali@example.com',
    items: [
      item('hickory-woodgrain-bangles', 1, 'Medium', 'hickory'),
      item('meenakari-resin-studs', 1, 'One size', 'cookie'),
    ],
    status: 'placed',
    placedAt: '2026-04-04T18:02:00.000Z',
    address: '4, Shyamla Hills Road',
    city: 'Bhopal',
    pincode: '462002',
    delivery: 'Standard · 5–7 days',
  }),
  buildOrder({
    id: 'AM-2614',
    customer: 'Sanya Kapadia',
    email: 'sanya.kapadia@example.com',
    items: [
      item('kadam-leaf-serving-tray', 2, 'Medium', 'hickory'),
      item('golden-hour-resin-candle', 1, 'Small', 'cookie'),
    ],
    status: 'delivered',
    placedAt: '2026-04-11T05:58:00.000Z',
    address: '26, Sector 9-C',
    city: 'Chandigarh',
    pincode: '160009',
    delivery: 'Express · 2–3 days',
  }),
  buildOrder({
    id: 'AM-2615',
    customer: 'Aman Verma',
    email: 'aman.verma@example.com',
    items: [
      item('sage-ripple-coasters', 3, 'Round · 9 cm', 'sage'),
      item('brooklyn-grid-catchall-tray', 1, 'Large', 'brooklyn'),
    ],
    status: 'paid',
    placedAt: '2026-04-18T12:14:00.000Z',
    address: '3, Palasia, AB Road',
    city: 'Indore',
    pincode: '452001',
    delivery: 'Standard · 5–7 days',
  }),
]
