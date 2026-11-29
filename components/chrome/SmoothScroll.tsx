'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import type Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setLenis } from '@/lib/scroll'
import { useDeviceProfile } from '@/lib/hooks/useDeviceProfile'

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const { ready, staticMode, coarsePointer } = useDeviceProfile()
  const pathname = usePathname()

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
  }, [])

  useEffect(() => {
    if (!ready || staticMode || coarsePointer) return

    let cancelled = false
    let instance: Lenis | null = null
    let tick: ((time: number) => void) | null = null

    void import('lenis').then(({ default: LenisConstructor }) => {
      if (cancelled) return

      instance = new LenisConstructor({
        duration: 1.15,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.15,
        autoRaf: false,
      })

      setLenis(instance)
      instance.on('scroll', ScrollTrigger.update)

      tick = (time: number) => instance?.raf(time * 1000)
      gsap.ticker.add(tick)
    })

    return () => {
      cancelled = true
      if (tick) gsap.ticker.remove(tick)
      if (instance) {
        instance.off('scroll', ScrollTrigger.update)
        instance.destroy()
        setLenis(null)
      }
    }
  }, [ready, staticMode, coarsePointer])

  useEffect(() => {
    ScrollTrigger.refresh()
  }, [pathname])

  return <>{children}</>
}
