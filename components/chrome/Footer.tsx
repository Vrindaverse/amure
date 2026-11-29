'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MagneticLink } from './Magnetic'
import { FooterWordmark } from './FooterWordmark'
import { useDeviceProfile } from '@/lib/hooks/useDeviceProfile'
import { scrollToSection } from '@/lib/scroll'
import { isEmail } from '@/lib/utils/validation'

const groups = [
  {
    title: 'Shop',
    links: [
      { href: '/shop', label: 'All pieces' },
      { href: '/shop?category=coasters', label: 'Coasters' },
      { href: '/shop?category=trays', label: 'Trays' },
      { href: '/shop?category=jewellery', label: 'Jewellery' },
    ],
  },
  {
    title: 'Custom studio',
    links: [
      { href: '/studio', label: 'Design your own' },
      { href: '/studio', label: 'Colour lab' },
      { href: '/wishlist', label: 'Saved pieces' },
      { href: '/cart', label: 'Your bag' },
    ],
  },
  {
    title: 'Help',
    links: [
      { href: '/track', label: 'Track an order' },
      { href: '/checkout', label: 'Checkout' },
      { href: '/cart', label: 'Coupon AMURE10' },
      { href: '/admin', label: 'Studio desk' },
    ],
  },
  {
    title: 'About',
    links: [
      { href: '/#after-dive', label: 'Our story' },
      { href: '#care-tips', label: 'Resin care tips' },
      { href: '/#after-dive', label: 'How we pour' },
      { href: '/studio', label: 'Materials' },
    ],
  },
]

const socials = ['Instagram', 'Pinterest', 'WhatsApp']

export function Footer() {
  const profile = useDeviceProfile()
  const [reveal, setReveal] = useState(false)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)
  const [socialMessage, setSocialMessage] = useState('')
  const [bubbles, setBubbles] = useState<number[]>([])
  const footerRef = useRef<HTMLElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const spacerRef = useRef<HTMLDivElement>(null)
  const waveRef = useRef<SVGSVGElement>(null)
  const bubbleTimers = useRef<number[]>([])
  const cinematic = reveal && profile.ready && !profile.staticMode && !profile.isMobile

  useEffect(() => {
    if (!profile.ready || profile.staticMode || profile.isMobile) return
    let cancelled = false

    const measure = async () => {
      await document.fonts.ready
      if (cancelled || !panelRef.current) return
      setReveal(panelRef.current.scrollHeight <= window.innerHeight + 2)
    }

    void measure()
    window.addEventListener('resize', measure)
    return () => {
      cancelled = true
      window.removeEventListener('resize', measure)
    }
  }, [profile.ready, profile.staticMode, profile.isMobile])

  useEffect(() => {
    if (!cinematic) return
    const main = document.getElementById('main')
    const spacer = spacerRef.current
    if (!main || !spacer) return
    gsap.registerPlugin(ScrollTrigger)

    const original = {
      position: main.style.position,
      zIndex: main.style.zIndex,
      backgroundColor: main.style.backgroundColor,
      willChange: main.style.willChange,
    }
    Object.assign(main.style, {
      position: 'relative',
      zIndex: '2',
      backgroundColor: 'var(--color-paper)',
    })

    const context = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: spacer,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: 0.9,
            invalidateOnRefresh: true,
            onToggle: (self) => {
              main.style.willChange = self.isActive ? 'transform' : original.willChange
            },
          },
        })
        .to(main, { y: () => -spacer.getBoundingClientRect().height, ease: 'none' }, 0)
        .fromTo(
          waveRef.current,
          { yPercent: -115, scaleY: 1.5, transformOrigin: '50% 0%' },
          { yPercent: 0, scaleY: 1, ease: 'none' },
          0,
        )
    }, footerRef)

    const refresh = window.requestAnimationFrame(() => ScrollTrigger.refresh())

    return () => {
      window.cancelAnimationFrame(refresh)
      context.revert()
      Object.assign(main.style, original)
      gsap.set(main, { clearProps: 'transform' })
    }
  }, [cinematic])

  useEffect(
    () => () => {
      bubbleTimers.current.forEach((timer) => window.clearTimeout(timer))
    },
    [],
  )

  const subscribe = (event: FormEvent) => {
    event.preventDefault()
    if (!isEmail(email)) {
      setSuccess(false)
      setMessage('Enter a valid email address.')
      return
    }
    setSuccess(true)
    setMessage('You are on the list. Watch for the next pour.')
    setEmail('')
  }

  const copyHandle = async () => {
    try {
      await navigator.clipboard.writeText('@amure.studio')
      setSocialMessage('Handle @amure.studio copied.')
    } catch {
      setSocialMessage('Find us at @amure.studio.')
    }
  }

  const backToSurface = () => {
    const count = profile.lowPower ? 7 : 16
    setBubbles(Array.from({ length: count }, (_, index) => index))
    bubbleTimers.current.push(
      window.setTimeout(() => scrollToSection(0), 180),
      window.setTimeout(() => setBubbles([]), 1900),
    )
  }

  const triggerRef = cinematic ? spacerRef : panelRef

  return (
    <>
      {cinematic && <div ref={spacerRef} className="h-[100svh]" aria-hidden="true" />}
      <footer ref={footerRef} aria-label="Site footer" className="resin-dark grain relative z-0 overflow-hidden">
        <div
          ref={panelRef}
          className={`overflow-hidden ${
            cinematic
              ? 'fixed inset-x-0 bottom-0 z-0 h-[100svh]'
              : 'relative py-12 md:h-[100svh] md:py-0'
          }`}
        >
          <div className="footer-vignette pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="footer-sweep pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

          <svg
            ref={waveRef}
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -top-1 left-0 z-0 h-24 w-full md:h-32"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="footer-wave-fill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#94A26D" />
                <stop offset="38%" stopColor="#E7CE9D" />
                <stop offset="72%" stopColor="#CCA56B" />
                <stop offset="100%" stopColor="#A9735C" />
              </linearGradient>
            </defs>
            <path
              d="M0 0 H1440 V92 C1360 120 1300 78 1220 104 C1160 126 1120 94 1060 112 C1010 128 980 106 930 124 C880 142 850 112 800 128 C760 144 720 116 670 130 C620 146 590 116 540 134 C500 152 460 122 410 138 C360 156 330 126 280 142 C230 160 190 130 140 146 C90 164 50 138 0 156 Z"
              fill="url(#footer-wave-fill)"
            />
            <path d="M300 141 C300 182 312 202 300 220 C288 202 300 182 300 141 Z" fill="#CCA56B" />
            <path d="M760 128 C760 166 772 190 760 208 C748 190 760 166 760 128 Z" fill="#A9735C" />
            <path d="M1160 110 C1160 150 1172 174 1160 192 C1148 174 1160 150 1160 110 Z" fill="#E7CE9D" />
            <ellipse cx="520" cy="42" rx="170" ry="20" fill="#FFF6DE" opacity="0.22" transform="rotate(-4 520 42)" />
          </svg>

          <div className="relative z-10 mx-auto flex max-w-[1500px] flex-col gap-8 px-5 md:h-full md:justify-between md:gap-0 md:px-10 md:pb-8 md:pt-24">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-paper/60 md:text-xs md:tracking-[0.28em]">The last pour</p>
              <h2 className="display mt-3 max-w-lg text-3xl md:mt-5 md:text-6xl">Take a piece home.</h2>
              <div className="mt-5 flex flex-wrap gap-3 md:mt-8">
                <MagneticLink
                  href="/shop"
                  className="rounded-full bg-cookie px-6 py-2.5 text-sm on-accent transition-transform hover:scale-[1.03] md:py-3"
                >
                  Shop now
                </MagneticLink>
                <MagneticLink
                  href="/studio"
                  className="rounded-full border border-paper/30 px-6 py-2.5 text-sm text-paper transition-colors hover:border-cookie hover:text-cookie md:py-3"
                >
                  Design your own
                </MagneticLink>
              </div>
            </div>

            <div className="hidden md:block md:mt-6">
              <FooterWordmark
                key={cinematic ? 'revealed' : 'static'}
                triggerRef={triggerRef}
                staticMode={profile.staticMode}
                coarsePointer={profile.coarsePointer}
                lowPower={profile.lowPower}
              />
            </div>

            <div className="footer-marquee relative mt-5 hidden overflow-hidden border-y border-paper/12 py-3 md:block" aria-hidden="true">
              <div className="footer-marquee-track flex w-max">
                {Array.from({ length: 4 }, (_, index) => (
                  <span key={index} className="display whitespace-nowrap px-8 text-xl text-paper/70 md:text-2xl">
                    hand poured <span className="text-brooklyn">·</span> small batch{' '}
                    <span className="text-brooklyn">·</span> made in India <span className="text-brooklyn">·</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-paper/12 pt-3 text-[11px] text-paper/60 md:gap-x-5 md:pt-4 md:text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {socials.map((social) => (
                  <button
                    key={social}
                    type="button"
                    onClick={() => void copyHandle()}
                    className="transition-colors hover:text-cookie"
                    aria-label={`Copy the ${social} handle for amure`}
                  >
                    {social}
                  </button>
                ))}
                <span className="hidden text-paper/40 sm:inline" role="status">
                  {socialMessage}
                </span>
              </div>
              <button
                type="button"
                onClick={backToSurface}
                className="ml-auto shrink-0 rounded-full border border-paper/25 px-4 py-2 text-paper transition-colors hover:border-cookie hover:text-cookie md:px-5 md:py-2.5"
              >
                Back to the surface
              </button>
            </div>
          </div>
        </div>

        <div className="resin-dark grain relative z-10 border-t border-paper/10 px-5 py-10 md:px-10 md:py-24">
          <div className="mx-auto grid max-w-[1500px] gap-8 md:gap-10 lg:grid-cols-[1.15fr_2fr] lg:items-start">
            <form onSubmit={subscribe}>
              <p className="text-xs uppercase tracking-[0.18em] text-paper/55">Notes from the studio</p>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email address"
                  aria-invalid={message === 'Enter a valid email address.'}
                  className="min-w-0 flex-1 rounded-full border border-paper/25 bg-transparent px-5 py-3 text-sm text-paper placeholder:text-paper/45"
                />
                <button type="submit" className="shrink-0 rounded-full bg-sage px-6 py-3 text-sm on-accent">
                  Join the list
                </button>
              </div>
              <div className="mt-3 flex min-h-8 items-center gap-3" role="status">
                <p className={`text-sm ${message === 'Enter a valid email address.' ? 'text-cookie' : 'text-paper/70'}`}>
                  {message}
                </p>
                <AnimatePresence>
                  {success && (
                    <motion.svg
                      viewBox="0 0 40 40"
                      className="h-8 w-8"
                      initial={profile.staticMode ? false : { y: -26, opacity: 0, scale: 0.6 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: profile.staticMode ? 0 : 0.7, ease: 'easeOut' }}
                      aria-hidden="true"
                    >
                      <path d="M20 4 C14 14 9 20 9 26 A11 11 0 0 0 31 26 C31 20 26 14 20 4 Z" fill="#CCA56B" />
                      <motion.circle
                        cx="20"
                        cy="30"
                        fill="none"
                        stroke="#FFF6DE"
                        strokeWidth="1.5"
                        initial={{ r: 2, opacity: 0.8 }}
                        animate={{ r: 18, opacity: 0 }}
                        transition={{ duration: profile.staticMode ? 0 : 0.8, delay: profile.staticMode ? 0 : 0.25 }}
                      />
                    </motion.svg>
                  )}
                </AnimatePresence>
              </div>
            </form>

            <div className="grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-4 md:gap-x-6 md:gap-y-8">
              {groups.map((group) => (
                <div key={group.title}>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-paper/50 md:text-xs md:tracking-[0.18em]">{group.title}</p>
                  <ul className="mt-3 space-y-2 text-xs text-paper/80 md:mt-4 md:space-y-2.5 md:text-sm">
                    {group.links.map((link, index) => (
                      <li key={`${group.title}-${link.label}`} className={index > 2 ? 'hidden sm:block' : ''}>
                        <Link href={link.href} className="transition-colors hover:text-cookie">
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mx-auto mt-8 flex max-w-[1500px] flex-col gap-2 border-t border-paper/12 pt-4 text-[11px] text-paper/60 md:mt-12 md:gap-3 md:pt-5 md:text-xs sm:flex-row sm:items-center sm:justify-between">
            <p id="care-tips" className="max-w-[32ch] text-paper/55">
              Care: wipe with a soft dry cloth and keep out of direct sun.
            </p>
            <p>© {new Date().getFullYear()} amure · hand poured, in small batches.</p>
          </div>
        </div>

        <AnimatePresence>
          {bubbles.length > 0 && (
            <div className="pointer-events-none fixed inset-0 z-[140] overflow-hidden" aria-hidden="true">
              {bubbles.map((index) => {
                const left = 4 + ((index * 37) % 92)
                const size = 6 + ((index * 13) % 18)
                const duration = 1.1 + ((index * 7) % 9) / 10
                return (
                  <motion.span
                    key={index}
                    className="absolute bottom-[-8%] rounded-full border border-cookie/70"
                    style={{ left: `${left}%`, width: size, height: size }}
                    initial={{ y: 0, opacity: 0 }}
                    animate={{ y: -(typeof window === 'undefined' ? 900 : window.innerHeight * 1.1), opacity: [0, 0.85, 0] }}
                    transition={{ duration, delay: index * 0.035, ease: 'easeOut' }}
                  />
                )
              })}
            </div>
          )}
        </AnimatePresence>
      </footer>
    </>
  )
}
