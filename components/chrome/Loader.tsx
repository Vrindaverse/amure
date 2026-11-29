'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useDeviceProfile } from '@/lib/hooks/useDeviceProfile'

const STORAGE_KEY = 'amure-intro'
const FULL_DURATION = 4.2
const HOLD_AT = 3.2
const REDUCED_MIN_MS = 1000
const HARD_LIMIT_MS = 8000

gsap.registerPlugin(CustomEase)
const EASE_SLOW = CustomEase.create('amure-slow', 'M0,0 C0.62,0 0.16,1 1,1')
const EASE_SOFT = CustomEase.create('amure-soft', 'M0,0 C0.18,0.68 0.24,1 1,1')

type LoaderMode = 'full' | 'short' | 'reduced'

const listeners = new Set<() => void>()

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === 'seen'
  } catch {
    return false
  }
}

function getServerSnapshot(): boolean {
  return false
}

function markSeen(): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, 'seen')
  } catch {
    void 0
  }
  listeners.forEach((listener) => listener())
}

function Grain({ lowPower }: { lowPower: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const size = lowPower ? 64 : 128
    canvas.width = size
    canvas.height = size
    const image = context.createImageData(size, size)
    for (let index = 0; index < image.data.length; index += 4) {
      const value = 118 + Math.floor(Math.random() * 137)
      image.data[index] = value
      image.data[index + 1] = value * 0.92
      image.data[index + 2] = value * 0.8
      image.data[index + 3] = 22 + Math.floor(Math.random() * 28)
    }
    context.putImageData(image, 0, 0)
  }, [lowPower])

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-70" aria-hidden="true" />
}

export function Loader() {
  const profile = useDeviceProfile()
  const seen = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const [done, setDone] = useState(false)
  const mode: LoaderMode = profile.ready && profile.staticMode ? 'reduced' : seen ? 'short' : 'full'

  const bgRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const uiRef = useRef<HTMLDivElement>(null)
  const barWrapRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  const reducedRootRef = useRef<HTMLDivElement>(null)
  const reducedBarRef = useRef<HTMLDivElement>(null)
  const reducedPctRef = useRef<HTMLParagraphElement>(null)
  const ariaRef = useRef<HTMLParagraphElement>(null)
  const streamRef = useRef<SVGGElement>(null)
  const discRef = useRef<SVGGElement>(null)
  const glassRef = useRef<SVGCircleElement>(null)
  const sweepRef = useRef<SVGRectElement>(null)
  const wordRef = useRef<SVGGElement>(null)
  const subRef = useRef<SVGTextElement>(null)
  const skipHandlerRef = useRef<() => void>(() => {})

  const progressRef = useRef(0)
  const startRef = useRef(0)
  const lastAnnouncedRef = useRef(-1)
  const assetsRef = useRef({ fonts: false, load: false })
  const waitingRef = useRef(false)
  const finishedRef = useRef(false)
  const reducedStartedRef = useRef(false)
  const rafRef = useRef<number | null>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const fadeRef = useRef<gsap.core.Animation | null>(null)

  useEffect(() => {
    if (!profile.ready || done) return

    gsap.registerPlugin(ScrollTrigger)
    const previousHtmlOverflow = document.documentElement.style.overflow
    const previousBodyOverflow = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    startRef.current = performance.now()

    const markFonts = () => {
      assetsRef.current.fonts = true
    }
    const markLoad = () => {
      assetsRef.current.load = true
    }
    const assetsReady = () => assetsRef.current.fonts && assetsRef.current.load
    const elapsed = () => performance.now() - startRef.current

    if ('fonts' in document) {
      void document.fonts.ready.then(markFonts)
    } else {
      markFonts()
    }
    if (document.readyState === 'complete') {
      markLoad()
    } else {
      window.addEventListener('load', markLoad, { once: true })
    }

    let lastPainted = -1
    const paint = (value: number) => {
      if (value === lastPainted) return
      lastPainted = value
      const percent = Math.round(value * 100)
      const transform = `scaleX(${value})`
      if (mode === 'reduced') {
        if (reducedPctRef.current) reducedPctRef.current.textContent = `${percent}%`
        if (reducedBarRef.current) reducedBarRef.current.style.transform = transform
      } else {
        if (counterRef.current) counterRef.current.textContent = `${percent}%`
        if (barRef.current) barRef.current.style.transform = transform
      }
      const announceStep = Math.floor(percent / 25) * 25
      if (ariaRef.current && announceStep !== lastAnnouncedRef.current) {
        lastAnnouncedRef.current = announceStep
        ariaRef.current.textContent = `Loading amure, ${announceStep} percent`
      }
    }

    const finish = () => {
      if (finishedRef.current) return
      finishedRef.current = true
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      tlRef.current?.kill()
      fadeRef.current?.kill()
      paint(1)
      document.documentElement.style.overflow = previousHtmlOverflow
      document.body.style.overflow = previousBodyOverflow
      markSeen()
      window.dispatchEvent(new Event('amure:loader-complete'))
      ScrollTrigger.refresh()
      setDone(true)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') skipHandlerRef.current()
    }
    window.addEventListener('keydown', onKeyDown)

    const skip = () => {
      if (finishedRef.current) return
      progressRef.current = 1
      paint(1)
      if (mode === 'reduced') {
        if (reducedStartedRef.current) return
        reducedStartedRef.current = true
        fadeRef.current = gsap.to(reducedRootRef.current, { opacity: 0, duration: 0.18, onComplete: finish })
        return
      }
      waitingRef.current = false
      if (!tlRef.current) return
      if (tlRef.current.paused()) tlRef.current.play()
      tlRef.current.timeScale(mode === 'short' ? 12 : 6)
    }
    skipHandlerRef.current = skip

    const tick = () => {
      const now = elapsed()
      if (mode !== 'reduced' && waitingRef.current && (assetsReady() || now >= HARD_LIMIT_MS)) {
        waitingRef.current = false
        tlRef.current?.play()
      }

      let target: number
      if (mode === 'reduced') {
        target = Math.min(1, now / REDUCED_MIN_MS)
      } else {
        const time = tlRef.current?.time() ?? 0
        target =
          time <= HOLD_AT
            ? (time / HOLD_AT) * 0.9
            : 0.9 + ((time - HOLD_AT) / (FULL_DURATION - HOLD_AT)) * 0.1
        if (!assetsReady()) target = Math.min(target, 0.9)
      }
      if (now >= HARD_LIMIT_MS) target = 1
      progressRef.current = Math.max(progressRef.current, target)
      paint(progressRef.current)

      if (mode === 'reduced' && progressRef.current >= 1 && !reducedStartedRef.current) {
        reducedStartedRef.current = true
        fadeRef.current = gsap.to(reducedRootRef.current, { opacity: 0, duration: 0.32, ease: EASE_SOFT, onComplete: finish })
      }

      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)

    if (mode === 'reduced') {
      paint(0)
      return () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
        fadeRef.current?.kill()
        window.removeEventListener('load', markLoad)
        window.removeEventListener('keydown', onKeyDown)
        document.documentElement.style.overflow = previousHtmlOverflow
        document.body.style.overflow = previousBodyOverflow
        skipHandlerRef.current = () => {}
      }
    }

    const streams = streamRef.current?.querySelectorAll<SVGPathElement>('.loader-stream') ?? []
    const blobs = discRef.current?.querySelectorAll<SVGGElement>('.loader-blob') ?? []
    const veins = discRef.current?.querySelectorAll<SVGPathElement>('.loader-vein') ?? []

    tlRef.current = gsap
      .timeline({ paused: true, onComplete: finish })
      .addLabel('glow', 0)
      .fromTo(glowRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: EASE_SLOW }, 'glow')
      .addLabel('pour', 0.6)
      .fromTo(
        streams,
        { strokeDashoffset: 1, opacity: 0 },
        { strokeDashoffset: 0, opacity: 1, duration: 0.52, ease: EASE_SLOW },
        'pour',
      )
      .fromTo(
        discRef.current,
        { scale: 0.12, opacity: 0, svgOrigin: '500 500' },
        { scale: 1, opacity: 1, duration: 0.46, ease: EASE_SOFT },
        'pour+=0.4',
      )
      .to(streams, { opacity: 0, duration: 0.3, ease: EASE_SOFT }, 'pour+=0.58')
      .addLabel('bloom', 1.4)
      .fromTo(
        blobs,
        { scale: 0.32, opacity: 0, rotation: -16, transformOrigin: '50% 50%' },
        { scale: 1, opacity: 0.48, rotation: 0, duration: 1.05, stagger: 0.08, ease: EASE_SLOW },
        'bloom',
      )
      .fromTo(
        veins,
        { strokeDashoffset: 1, opacity: 0 },
        { strokeDashoffset: 0, opacity: 0.62, duration: 0.9, stagger: 0.1, ease: EASE_SOFT },
        'bloom+=0.22',
      )
      .addLabel('cure', 2.8)
      .fromTo(glassRef.current, { opacity: 0 }, { opacity: 1, duration: 0.42, ease: EASE_SLOW }, 'cure')
      .fromTo(
        sweepRef.current,
        { x: -640, opacity: 0 },
        { x: 900, opacity: 0.9, duration: 0.56, ease: EASE_SLOW },
        'cure+=0.06',
      )
      .to(sweepRef.current, { opacity: 0, duration: 0.14 }, 'cure+=0.6')
      .fromTo(
        wordRef.current,
        { opacity: 0, letterSpacing: '0.24em', y: 12, svgOrigin: '500 500' },
        { opacity: 1, letterSpacing: '0.06em', y: 0, duration: 0.52, ease: EASE_SOFT },
        'cure+=0.14',
      )
      .fromTo(subRef.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: EASE_SOFT }, 'cure+=0.32')
      .addLabel('hold', HOLD_AT)
      .call(() => {
        if (!assetsReady() && elapsed() < HARD_LIMIT_MS) {
          waitingRef.current = true
          tlRef.current?.pause()
        }
      }, undefined, 'hold')
      .addLabel('push', 3.4)
      .to(
        discRef.current,
        { scale: 3.35, duration: 0.8, ease: EASE_SLOW, svgOrigin: '500 500' },
        'push',
      )
      .to(wordRef.current, { scale: 1.62, y: -6, duration: 0.72, ease: EASE_SLOW }, 'push')
      .to(subRef.current, { opacity: 0, duration: 0.28, ease: EASE_SOFT }, 'push+=0.12')
      .to(veins, { opacity: 0.18, duration: 0.36, ease: EASE_SOFT }, 'push')
      .to(blobs, { opacity: 0.16, duration: 0.4, ease: EASE_SOFT }, 'push')
      .to(glowRef.current, { opacity: 0.72, duration: 0.5, ease: EASE_SLOW }, 'push')
      .to([uiRef.current, barWrapRef.current], { opacity: 0, duration: 0.34, ease: EASE_SOFT }, 'push+=0.08')
      .to(bgRef.current, { opacity: 0, duration: 0.7, ease: EASE_SLOW }, 'push+=0.08')

    tlRef.current.timeScale(mode === 'short' ? 4.2 : 1)
    tlRef.current.play()

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      tlRef.current?.kill()
      fadeRef.current?.kill()
      window.removeEventListener('load', markLoad)
      window.removeEventListener('keydown', onKeyDown)
      document.documentElement.style.overflow = previousHtmlOverflow
      document.body.style.overflow = previousBodyOverflow
      skipHandlerRef.current = () => {}
    }
  }, [done, mode, profile.ready])

  if (done) return null

  return (
    <div className="fixed inset-0 z-[200] overflow-hidden" aria-label="Loading amure" aria-busy="true">
      <div ref={bgRef} className="absolute inset-0 bg-ink">
        <div
          ref={glowRef}
          className="absolute inset-0 opacity-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(231,206,157,0.20) 0%, rgba(204,165,107,0.09) 28%, rgba(31,26,20,0) 64%)',
          }}
        />
        <Grain lowPower={profile.lowPower} />
      </div>

      {mode === 'reduced' ? (
        <div ref={reducedRootRef} className="absolute inset-0 grid place-items-center text-paper">
          <div className="text-center">
            <p className="display text-5xl lowercase">amure</p>
            <div className="mx-auto mt-7 h-px w-48 bg-paper/25">
              <div ref={reducedBarRef} className="h-full origin-left scale-x-0 bg-cookie" />
            </div>
            <p ref={reducedPctRef} className="mt-3 text-xs uppercase tracking-[0.2em] text-paper/70">
              0%
            </p>
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <svg
            viewBox="0 0 1000 1000"
            className="h-[min(92vmin,720px)] w-[min(92vmin,720px)] overflow-visible"
            style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
          >
            <defs>
              <radialGradient id="loader-resin" cx="40%" cy="32%" r="76%">
                <stop offset="0%" stopColor="#FBF6EA" stopOpacity="0.98" />
                <stop offset="46%" stopColor="#E7CE9D" stopOpacity="0.94" />
                <stop offset="100%" stopColor="#CCA56B" stopOpacity="0.88" />
              </radialGradient>
              <linearGradient id="loader-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E7CE9D" />
                <stop offset="50%" stopColor="#FFF6DF" />
                <stop offset="100%" stopColor="#A9735C" />
              </linearGradient>
              <linearGradient id="loader-sweep" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FBF6EA" stopOpacity="0" />
                <stop offset="50%" stopColor="#FBF6EA" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#FBF6EA" stopOpacity="0" />
              </linearGradient>
              <filter id="loader-soft" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation={profile.lowPower ? 10 : 18} />
              </filter>
              <clipPath id="loader-disc-clip">
                <circle cx="500" cy="500" r="298" />
              </clipPath>
            </defs>

            <g ref={streamRef} opacity="0" fill="none">
              <path
                className="loader-stream"
                d="M500 -100 C494 80 506 240 500 470"
                pathLength={1}
                stroke="url(#loader-gold)"
                strokeWidth="3"
                strokeDasharray={1}
                strokeDashoffset={1}
              />
            </g>

            <g ref={discRef} opacity="0">
              <circle cx="500" cy="500" r="300" fill="url(#loader-resin)" />
              <g clipPath="url(#loader-disc-clip)">
                <path
                  className="loader-blob"
                  d="M250 430 C330 300 520 300 620 400 C720 500 620 670 450 690 C300 706 190 570 250 430Z"
                  fill="#94A26D"
                  opacity="0"
                  filter="url(#loader-soft)"
                />
                <path
                  className="loader-blob"
                  d="M350 290 C500 220 720 330 760 470 C800 610 650 720 500 690 C360 664 260 380 350 290Z"
                  fill="#A9735C"
                  opacity="0"
                  filter="url(#loader-soft)"
                />
                <path
                  className="loader-blob"
                  d="M300 540 C400 420 610 420 720 530 C820 630 700 760 520 760 C360 760 220 640 300 540Z"
                  fill="#E7CE9D"
                  opacity="0"
                  filter="url(#loader-soft)"
                />
                <path
                  className="loader-blob"
                  d="M420 250 C560 260 690 390 650 540 C610 690 400 740 310 620 C220 500 300 240 420 250Z"
                  fill="#CCA56B"
                  opacity="0"
                  filter="url(#loader-soft)"
                />
                <path
                  className="loader-vein"
                  d="M230 520 C360 420 470 590 600 450 C680 362 760 430 810 500"
                  pathLength={1}
                  fill="none"
                  stroke="url(#loader-gold)"
                  strokeWidth="2"
                  strokeDasharray={1}
                  strokeDashoffset={1}
                  opacity="0"
                />
                <path
                  className="loader-vein"
                  d="M270 640 C390 560 500 690 620 570 C700 492 770 560 820 620"
                  pathLength={1}
                  fill="none"
                  stroke="url(#loader-gold)"
                  strokeWidth="1.5"
                  strokeDasharray={1}
                  strokeDashoffset={1}
                  opacity="0"
                />
                <circle ref={glassRef} cx="500" cy="500" r="298" fill="#FBF6EA" opacity="0" />
                <rect
                  ref={sweepRef}
                  x="-160"
                  y="120"
                  width="190"
                  height="760"
                  fill="url(#loader-sweep)"
                  opacity="0"
                  transform="rotate(-24 500 500)"
                />
              </g>
              <circle cx="500" cy="500" r="300" fill="none" stroke="url(#loader-gold)" strokeWidth="2" opacity="0.45" />
            </g>

            <g ref={wordRef} opacity="0" style={{ letterSpacing: '0.24em' }}>
              <text x="500" y="528" textAnchor="middle" fontSize="150" fill="#1F1A14">
                amure
              </text>
            </g>
            <text
              ref={subRef}
              x="500"
              y="594"
              textAnchor="middle"
              fontSize="24"
              fill="#1F1A14"
              opacity="0"
              style={{ letterSpacing: '0.18em' }}
            >
              Hand-poured resin art
            </text>
          </svg>
        </div>
      )}

      <div ref={uiRef} className="pointer-events-none absolute inset-0">
        <button
          type="button"
          onClick={() => skipHandlerRef.current()}
          className="pointer-events-auto absolute bottom-8 left-5 min-h-11 rounded-full px-4 py-3 text-xs uppercase tracking-[0.22em] text-paper/55 transition-colors hover:text-paper md:bottom-10 md:left-10"
        >
          Skip
        </button>
        <span
          ref={counterRef}
          className="absolute bottom-8 right-5 min-h-11 px-1 py-3 text-xs tabular-nums tracking-[0.2em] text-paper/70 md:bottom-10 md:right-10"
        >
          0%
        </span>
      </div>

      <div ref={barWrapRef} className="absolute bottom-0 left-0 h-px w-full bg-paper/15">
        <div ref={barRef} className="h-full origin-left scale-x-0 bg-cookie" />
      </div>

      <p ref={ariaRef} className="sr-only" aria-live="polite">
        Loading amure, 0 percent
      </p>
    </div>
  )
}
