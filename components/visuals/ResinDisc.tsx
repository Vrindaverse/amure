'use client'

import { useEffect, useMemo, useRef, type CSSProperties, type PointerEvent } from 'react'
import { hashSeed, mulberry32 } from '@/lib/utils/format'

const colours = ['#94A26D', '#E7CE9D', '#CCA56B', '#A9735C']

interface ResinDiscProps {
  seed?: string
  className?: string
  interactive?: boolean
  lowPower?: boolean
  crisp?: boolean
}

export function ResinDisc({ seed = 'amure-surface', className = '', interactive = false, lowPower = false, crisp = false }: ResinDiscProps) {
  const ref = useRef<HTMLDivElement>(null)
  const rectRef = useRef<DOMRect | null>(null)
  const frameRef = useRef(0)
  const pendingRef = useRef({ x: 0.5, y: 0.5 })
  const art = useMemo(() => {
    const random = mulberry32(hashSeed(seed))
    return {
      ribbons: Array.from({ length: lowPower ? 4 : 8 }, (_, index) => ({
        d: `M ${40 + random() * 120} ${80 + random() * 400} C ${180 + random() * 120} ${60 + random() * 220}, ${320 + random() * 140} ${320 + random() * 180}, ${520 + random() * 60} ${100 + random() * 380}`,
        stroke: colours[index % colours.length],
        width: 18 + random() * 38,
        opacity: 0.16 + random() * 0.24,
      })),
      bubbles: Array.from({ length: lowPower ? 12 : 28 }, () => ({
        cx: 70 + random() * 460,
        cy: 70 + random() * 460,
        r: 2 + random() * 8,
        opacity: 0.2 + random() * 0.5,
      })),
      flakes: Array.from({ length: lowPower ? 10 : 22 }, () => {
        const x = 70 + random() * 460
        const y = 70 + random() * 460
        const size = 3 + random() * 10
        return {
          points: `${x},${y} ${x + size},${y - size * 0.5} ${x + size * 0.6},${y + size * 0.7} ${x - size * 0.4},${y + size * 0.2}`,
          opacity: 0.4 + random() * 0.5,
        }
      }),
    }
  }, [lowPower, seed])

  useEffect(
    () => () => {
      if (frameRef.current !== 0) window.cancelAnimationFrame(frameRef.current)
    },
    [],
  )

  const queuePointer = () => {
    if (frameRef.current !== 0) return
    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = 0
      const node = ref.current
      if (!node) return
      node.style.setProperty('--mx', pendingRef.current.x.toFixed(3))
      node.style.setProperty('--my', pendingRef.current.y.toFixed(3))
    })
  }

  const enter = () => {
    if (!interactive) return
    rectRef.current = ref.current?.getBoundingClientRect() ?? null
  }

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactive || !ref.current || event.pointerType === 'touch') return
    const rect = rectRef.current ?? ref.current.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    pendingRef.current = {
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    }
    queuePointer()
  }

  const leave = () => {
    rectRef.current = null
    pendingRef.current = { x: 0.5, y: 0.5 }
    queuePointer()
  }

  return (
    <div
      ref={ref}
      className={`relative aspect-square overflow-hidden rounded-full ${className}`}
      style={{ '--mx': 0.5, '--my': 0.5 } as CSSProperties}
      onPointerEnter={enter}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <svg viewBox="0 0 600 600" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="disc-base" cx="32%" cy="24%" r="86%">
            <stop offset="0%" stopColor={crisp ? '#E7CE9D' : '#FFF6DE'} />
            <stop offset="40%" stopColor={crisp ? '#94A26D' : '#E7CE9D'} />
            <stop offset="72%" stopColor="#CCA56B" />
            <stop offset="100%" stopColor="#A9735C" />
          </radialGradient>
          <linearGradient id="disc-gloss" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={crisp ? 0.16 : 0.75} />
            <stop offset="34%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="70%" stopColor="#1F1A14" stopOpacity={crisp ? 0.06 : 0.1} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={crisp ? 0.12 : 0.35} />
          </linearGradient>
          <clipPath id="disc-clip">
            <circle cx="300" cy="300" r="298" />
          </clipPath>
        </defs>
        <circle cx="300" cy="300" r="298" fill="url(#disc-base)" />
        <g clipPath="url(#disc-clip)">
          {art.ribbons.map((ribbon, index) => (
            <g key={index}>
              {!crisp && (
                <>
                  <path
                    d={ribbon.d}
                    fill="none"
                    stroke={ribbon.stroke}
                    strokeWidth={ribbon.width * 1.65}
                    strokeLinecap="round"
                    opacity={ribbon.opacity * 0.12}
                  />
                  <path
                    d={ribbon.d}
                    fill="none"
                    stroke={ribbon.stroke}
                    strokeWidth={ribbon.width * 1.22}
                    strokeLinecap="round"
                    opacity={ribbon.opacity * 0.2}
                  />
                </>
              )}
              <path
                d={ribbon.d}
                fill="none"
                stroke={ribbon.stroke}
                strokeWidth={crisp ? ribbon.width * 0.62 : ribbon.width}
                strokeLinecap="round"
                opacity={crisp ? Math.min(0.58, ribbon.opacity + 0.18) : ribbon.opacity}
              />
            </g>
          ))}
          {art.flakes.map((flake, index) => (
            <polygon
              key={index}
              points={flake.points}
              fill={crisp ? (index % 3 === 0 ? '#E7CE9D' : '#CCA56B') : index % 3 === 0 ? '#FFF3C4' : '#E4C36D'}
              opacity={crisp ? Math.min(0.8, flake.opacity + 0.1) : flake.opacity}
            />
          ))}
          {art.bubbles.map((bubble, index) => (
            <circle
              key={index}
              cx={bubble.cx}
              cy={bubble.cy}
              r={bubble.r}
              fill="none"
              stroke="#FFFDF3"
              strokeWidth="1.2"
              opacity={crisp ? bubble.opacity * 0.5 : bubble.opacity}
            />
          ))}
          <rect width="600" height="600" fill="url(#disc-gloss)" />
        </g>
        <circle cx="300" cy="300" r="297" fill="none" stroke="#FFF7E5" strokeOpacity={crisp ? 0.32 : 0.65} strokeWidth="2" />
        <circle cx="300" cy="300" r="282" fill="none" stroke="#1F1A14" strokeOpacity="0.12" strokeWidth="1" />
      </svg>
      <div
        className="pointer-events-none absolute inset-0 rounded-full transition-transform duration-200 ease-out"
        style={{
          background:
            crisp
              ? 'radial-gradient(circle at 32% 24%, rgba(255,255,255,0.18), rgba(255,255,255,0) 36%)'
              : 'radial-gradient(circle at 32% 24%, rgba(255,255,255,0.72), rgba(255,255,255,0) 42%)',
          transform:
            'translate(calc((var(--mx) - 0.5) * 70px), calc((var(--my) - 0.5) * 70px))',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 rounded-full mix-blend-multiply transition-transform duration-300 ease-out"
        style={{
          background:
            'radial-gradient(circle at 72% 78%, rgba(31,26,20,0.22), rgba(31,26,20,0) 45%)',
          transform:
            'translate(calc((var(--mx) - 0.5) * -40px), calc((var(--my) - 0.5) * -40px))',
        }}
      />
    </div>
  )
}
