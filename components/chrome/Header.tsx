'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { useCartStore, selectCartCount } from '@/lib/store/cart'
import { useUIStore } from '@/lib/store/ui'
import { useHydrated } from '@/lib/hooks/useHydrated'
import { useDeviceProfile } from '@/lib/hooks/useDeviceProfile'
import { MagneticLink } from './Magnetic'

const navEase = [0.22, 1, 0.36, 1] as const

const links = [
  { href: '/shop', label: 'Shop' },
  { href: '/studio', label: 'Studio' },
  { href: '/track', label: 'Track' },
  { href: '/wishlist', label: 'Wishlist' },
  { href: '/admin', label: 'Admin' },
]

export function Header() {
  const hydrated = useHydrated()
  const { staticMode } = useDeviceProfile()
  const pathname = usePathname()
  const count = useCartStore(selectCartCount)
  const { openCart, menuOpen, toggleMenu, closeMenu } = useUIStore()
  const [scrolled, setScrolled] = useState(false)
  const scrolledRef = useRef(false)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const next = window.scrollY > 40
      if (next === scrolledRef.current) return
      scrolledRef.current = next
      setScrolled(next)
    }
    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    closeMenu()
  }, [pathname, closeMenu])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[120] transition-colors duration-500 ${
        scrolled || menuOpen ? 'border-b border-ink/10 bg-paper/92 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <div className="edge flex h-[72px] items-center justify-between gap-6 md:h-[84px]">
        <Link href="/" className="display relative z-10 text-3xl lowercase md:text-4xl" aria-label="amure home">
          amure<span className="text-brooklyn">.</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm md:flex" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative py-1 transition-colors hover:text-brooklyn ${
                pathname === link.href ? 'text-brooklyn' : 'text-ink/80'
              }`}
            >
              {link.label}
              {pathname === link.href && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute inset-x-0 -bottom-0.5 h-px bg-brooklyn"
                />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openCart}
            className="flex h-11 items-center gap-2 rounded-full border border-ink/15 px-4 text-sm transition-colors hover:border-brooklyn hover:bg-cookie/40"
            aria-label={`Open cart, ${hydrated ? count : 0} items`}
          >
            <span>Bag</span>
            <span className="grid h-6 min-w-6 place-items-center rounded-full bg-ink px-1.5 text-xs text-paper">
              {hydrated ? count : 0}
            </span>
          </button>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 md:hidden"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 top-0 h-px w-full bg-ink transition-transform ${menuOpen ? 'translate-y-[6px] rotate-45' : ''}`} />
              <span className={`absolute bottom-0 left-0 h-px w-full bg-ink transition-transform ${menuOpen ? '-translate-y-[5px] -rotate-45' : ''}`} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            className="flex flex-col gap-0 border-t border-ink/10 bg-paper/98 px-5 pb-7 pt-3 shadow-lift backdrop-blur-md md:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0 }}
            animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
            exit={{ clipPath: 'inset(0 0 100% 0)', opacity: 0 }}
            transition={staticMode ? { duration: 0 } : { duration: 0.28, ease: navEase }}
            aria-label="Mobile navigation"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="display flex min-h-12 items-center border-b border-ink/10 py-2 text-2xl text-ink/85 transition-colors hover:text-brooklyn focus-visible:text-brooklyn"
              >
                {link.label}
              </Link>
            ))}
            <MagneticLink
              href="/studio"
              className="mt-5 min-h-11 rounded-full bg-ink px-6 py-3 text-center text-sm text-paper transition-colors hover:bg-brooklyn hover:text-paper focus-visible:text-paper active:text-paper"
            >
              Start a custom piece
            </MagneticLink>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
