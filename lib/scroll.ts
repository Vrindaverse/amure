import type Lenis from 'lenis'

let activeLenis: Lenis | null = null

export function setLenis(instance: Lenis | null): void {
  activeLenis = instance
}

export function scrollToSection(target: string | number | HTMLElement, offset = 0): void {
  if (activeLenis) {
    activeLenis.scrollTo(target, { offset, duration: 1.4 })
    return
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target + offset, behavior: 'smooth' })
    return
  }

  const element = typeof target === 'string' ? document.querySelector(target) : target
  element?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
