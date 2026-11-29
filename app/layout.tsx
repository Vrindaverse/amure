import { DM_Sans, Fraunces } from 'next/font/google'
import { SiteShell } from '@/components/chrome/SiteShell'
import './globals.css'

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  axes: ['SOFT', 'WONK'],
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
})

export const metadata = {
  title: {
    default: 'amure — handmade resin art',
    template: '%s · amure',
  },
  description:
    'Small-batch resin coasters, trays, clocks, jewellery and keepsakes. Pour your own colours in the amure studio.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  )
}
