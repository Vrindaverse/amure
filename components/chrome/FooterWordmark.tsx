'use client'

import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const letters = [
  { char: 'a', x: 205 },
  { char: 'm', x: 515 },
  { char: 'u', x: 785 },
  { char: 'r', x: 995 },
  { char: 'e', x: 1195 },
]

interface FooterWordmarkProps {
  triggerRef: RefObject<HTMLElement | null>
  staticMode: boolean
  coarsePointer: boolean
  lowPower: boolean
}

export function FooterWordmark({ triggerRef, staticMode, coarsePointer, lowPower }: FooterWordmarkProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const stirRef = useRef<SVGGElement>(null)
  const rippleLayerRef = useRef<SVGGElement>(null)
  const glintRef = useRef<SVGGElement>(null)
  const riseRefs = useRef<(SVGGElement | null)[]>([])
  const liquidRefs = useRef<(SVGGElement | null)[]>([])
  const hoverRefs = useRef<(SVGGElement | null)[]>([])
  const ripples = useRef<Set<SVGCircleElement>>(new Set())
  const rectRef = useRef<DOMRect | null>(null)
  const quickXRef = useRef<((value: number) => void) | null>(null)
  const quickYRef = useRef<((value: number) => void) | null>(null)
  const lastRipple = useRef(0)
  const glintPlayed = useRef(false)

  useEffect(() => {
    if (staticMode) return
    gsap.registerPlugin(ScrollTrigger)
    const trigger = triggerRef.current
    if (!trigger) return

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger,
          start: 'top 88%',
          end: 'bottom bottom',
          scrub: 0.85,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (self.progress > 0.93 && !glintPlayed.current && glintRef.current) {
              glintPlayed.current = true
              gsap.fromTo(
                glintRef.current,
                { x: -1500, opacity: 0 },
                { x: 1500, opacity: 0.9, duration: 1.6, ease: 'power2.inOut' },
              )
            }
            if (self.progress < 0.84 && glintPlayed.current && glintRef.current) {
              glintPlayed.current = false
              gsap.killTweensOf(glintRef.current)
              gsap.set(glintRef.current, { x: -1500, opacity: 0 })
            }
          },
        },
      })

      timeline
        .fromTo(
          riseRefs.current.filter(Boolean),
          { y: 58, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, stagger: 0.08, duration: 0.45, ease: 'none' },
          0.12,
        )
        .fromTo(
          liquidRefs.current.filter(Boolean),
          { scaleY: 0.02 },
          { scaleY: 1, stagger: 0.05, duration: 0.7, ease: 'none' },
          0.28,
        )

      gsap.set(glintRef.current, { x: -1500, opacity: 0 })
    }, svgRef)

    const activeRipples = ripples.current
    return () => {
      activeRipples.forEach((circle) => gsap.killTweensOf(circle))
      activeRipples.clear()
      context.revert()
    }
  }, [staticMode, triggerRef])

  useEffect(() => {
    if (staticMode) return
    const hoverTargets = hoverRefs.current
    return () => {
      hoverTargets.forEach((element) => {
        if (element) gsap.killTweensOf(element)
      })
    }
  }, [staticMode])

  useEffect(() => {
    if (staticMode || !stirRef.current) return
    quickXRef.current = gsap.quickTo(stirRef.current, 'x', { duration: 0.8, ease: 'power3.out' })
    quickYRef.current = gsap.quickTo(stirRef.current, 'y', { duration: 0.8, ease: 'power3.out' })
    return () => {
      quickXRef.current = null
      quickYRef.current = null
    }
  }, [staticMode])

  const stir = (event: PointerEvent<SVGSVGElement>) => {
    if (staticMode || coarsePointer || !svgRef.current) return
    const rect = rectRef.current ?? svgRef.current.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / rect.width
    const ny = (event.clientY - rect.top) / rect.height

    quickXRef.current?.((nx - 0.5) * 18)
    quickYRef.current?.((ny - 0.5) * 12)

    const now = performance.now()
    if (now - lastRipple.current < (lowPower ? 190 : 110) || !rippleLayerRef.current) return
    lastRipple.current = now

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    circle.setAttribute('cx', String(nx * 1400))
      circle.setAttribute('cy', String(ny * 280))

    circle.setAttribute('r', '0')
    circle.setAttribute('fill', 'none')
    circle.setAttribute('stroke', '#FFF6DE')
    circle.setAttribute('stroke-width', '2')
    circle.setAttribute('opacity', '0.55')
    rippleLayerRef.current.appendChild(circle)
    ripples.current.add(circle)

    gsap.to(circle, {
      attr: { r: lowPower ? 30 : 48 },
      opacity: 0,
      duration: lowPower ? 0.7 : 0.95,
      ease: 'power2.out',
      onComplete: () => {
        circle.remove()
        ripples.current.delete(circle)
      },
    })
  }

  const hoverLetter = (index: number, active: boolean) => {
    if (staticMode || coarsePointer) return
    const element = hoverRefs.current[index]
    if (!element) return
    gsap.to(element, {
      scaleX: active ? 1.085 : 1,
      scaleY: active ? 0.94 : 1,
      duration: active ? 0.5 : 0.7,
      ease: 'power3.out',
      transformOrigin: '50% 70%',
      overwrite: 'auto',
    })
  }

  const textStyle = {
    fontFamily: 'var(--font-display)',
    fontSize: 250,
    fontWeight: 500,
    fontVariationSettings: '"SOFT" 40, "WONK" 1',
  } as const

  return (
    <div className="relative mx-auto w-full" aria-label="amure">
      <svg
        ref={svgRef}
        viewBox="0 0 1400 280"
        className="block w-full overflow-visible"
        role="img"
        aria-label="amure wordmark filled with liquid pigment"
        onPointerEnter={() => {
          rectRef.current = svgRef.current?.getBoundingClientRect() ?? null
        }}
        onPointerMove={stir}
      >
        <defs>
          <linearGradient id="footer-liquid" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#94A26D" />
            <stop offset="34%" stopColor="#E7CE9D" />
            <stop offset="68%" stopColor="#CCA56B" />
            <stop offset="100%" stopColor="#A9735C" />
          </linearGradient>
          <linearGradient id="footer-glint" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFF7E4" stopOpacity="0" />
            <stop offset="48%" stopColor="#FFF7E4" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFF7E4" stopOpacity="0" />
          </linearGradient>
          <clipPath id="footer-all-letters" clipPathUnits="userSpaceOnUse">
            {letters.map((letter, index) => (
              <text key={index} x={letter.x} y="220" textAnchor="middle" style={textStyle}>
                {letter.char}
              </text>
            ))}
          </clipPath>
          {letters.map((letter, index) => (
            <clipPath key={index} id={`footer-letter-${index}`} clipPathUnits="userSpaceOnUse">
              <text x={letter.x} y="220" textAnchor="middle" style={textStyle}>
                {letter.char}
              </text>
            </clipPath>
          ))}
        </defs>

        <g ref={stirRef}>
          {letters.map((letter, index) => (
            <g
            key={letter.char}
            ref={(element) => {
              riseRefs.current[index] = element
            }}
            onPointerEnter={() => hoverLetter(index, true)}
            onPointerLeave={() => hoverLetter(index, false)}
          >
            <text
              x={letter.x}
              y="220"
              textAnchor="middle"
              style={textStyle}
              fill="none"
              stroke="#E7CE9D"
              strokeOpacity="0.28"
              strokeWidth="1.6"
            >
              {letter.char}
            </text>
            <g clipPath={`url(#footer-letter-${index})`}>
              <g
                ref={(element) => {
                  hoverRefs.current[index] = element
                }}
              >
                <g
                  ref={(element) => {
                    liquidRefs.current[index] = element
                  }}
                  style={{ transformOrigin: `${letter.x}px 280px` }}
                >
                  <rect x={letter.x - 180} y="0" width="360" height="280" fill="url(#footer-liquid)" />
                  <path
                    d={`M ${letter.x - 200} 170 C ${letter.x - 90} 110, ${letter.x + 40} 230, ${letter.x + 200} 150`}
                    fill="none"
                    stroke="#FFF6DE"
                    strokeOpacity="0.26"
                    strokeWidth="26"
                  />
                  <circle cx={letter.x - 54} cy="220" r="9" fill="none" stroke="#FFFDF4" strokeOpacity="0.5" />
                  <circle cx={letter.x + 62} cy="126" r="5" fill="none" stroke="#FFFDF4" strokeOpacity="0.4" />
                </g>
              </g>
            </g>
          </g>
          ))}
        </g>

        <g clipPath="url(#footer-all-letters)">
          <g ref={rippleLayerRef} />
          <g ref={glintRef} opacity="0">
            <rect x="0" y="-40" width="230" height="420" fill="url(#footer-glint)" transform="rotate(18 115 170)" />
          </g>
        </g>
      </svg>
    </div>
  )
}
