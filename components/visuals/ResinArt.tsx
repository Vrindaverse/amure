'use client'

import { useMemo } from 'react'
import type { Colour } from '@/types'
import { hashSeed, mulberry32 } from '@/lib/utils/format'

const palette: Record<Colour, string> = {
  sage: '#94A26D',
  cookie: '#E7CE9D',
  hickory: '#CCA56B',
  brooklyn: '#A9735C',
}

interface ResinArtProps {
  seed: string
  colour?: Colour
  className?: string
  detailed?: boolean
  label?: string
}

interface ArtData {
  ribbons: { d: string; stroke: string; width: number; opacity: number }[]
  bubbles: { cx: number; cy: number; r: number; opacity: number }[]
  flakes: { points: string; opacity: number; fill: string }[]
  petals: { cx: number; cy: number; r: number; rotate: number }[]
}

function buildArt(seed: string, colour: Colour, detailed: boolean): ArtData {
  const random = mulberry32(hashSeed(`${seed}-${colour}`))
  const base = palette[colour]
  const others = (Object.keys(palette) as Colour[]).filter((key) => key !== colour)
  const ribbons = Array.from({ length: detailed ? 7 : 4 }, (_, index) => {
    const y = 60 + random() * 280
    const bend = 80 + random() * 160
    return {
      d: `M -40 ${y} C ${80 + random() * 60} ${y - bend}, ${220 + random() * 80} ${y + bend}, 440 ${y - 40 + random() * 80}`,
      stroke: index % 3 === 0 ? palette[others[index % others.length]] : base,
      width: 10 + random() * 34,
      opacity: 0.18 + random() * 0.3,
    }
  })
  const bubbles = Array.from({ length: detailed ? 26 : 13 }, () => ({
    cx: 20 + random() * 360,
    cy: 20 + random() * 360,
    r: 1.5 + random() * 7,
    opacity: 0.18 + random() * 0.42,
  }))
  const flakes = Array.from({ length: detailed ? 18 : 9 }, () => {
    const x = 20 + random() * 360
    const y = 20 + random() * 360
    const size = 3 + random() * 9
    return {
      points: `${x},${y} ${x + size},${y - size * 0.45} ${x + size * 0.7},${y + size * 0.6} ${x - size * 0.3},${y + size * 0.25}`,
      opacity: 0.35 + random() * 0.5,
      fill: random() > 0.25 ? '#EFD68A' : '#FFF4CF',
    }
  })
  const petals = detailed
    ? Array.from({ length: 3 }, () => ({
        cx: 80 + random() * 240,
        cy: 80 + random() * 240,
        r: 10 + random() * 13,
        rotate: random() * 180,
      }))
    : []

  return { ribbons, bubbles, flakes, petals }
}

export function ResinArt({ seed, colour = 'cookie', className = '', detailed = false, label }: ResinArtProps) {
  const art = useMemo(() => buildArt(seed, colour, detailed), [seed, colour, detailed])
  const gradientId = `resin-${hashSeed(seed).toString(36)}`
  const flower = '#5F6B3F'

  return (
    <svg
      className={className}
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label ?? `Handmade resin surface in ${colour}`}
    >
      <defs>
        <radialGradient id={`${gradientId}-base`} cx="32%" cy="22%" r="88%">
          <stop offset="0%" stopColor="#FFF4D8" />
          <stop offset="45%" stopColor={palette[colour]} />
          <stop offset="100%" stopColor={palette[colour]} stopOpacity="0.72" />
        </radialGradient>
        <linearGradient id={`${gradientId}-gloss`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
          <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="78%" stopColor="#1F1A14" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.3" />
        </linearGradient>
        <filter id={`${gradientId}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={detailed ? 9 : 4} />
        </filter>
      </defs>

      <rect width="400" height="400" fill={`url(#${gradientId}-base)`} />
      <g filter={`url(#${gradientId}-soft)`} opacity="0.75">
        {art.ribbons.map((ribbon, index) => (
          <path
            key={index}
            d={ribbon.d}
            fill="none"
            stroke={ribbon.stroke}
            strokeWidth={ribbon.width}
            strokeLinecap="round"
            opacity={ribbon.opacity}
          />
        ))}
      </g>
      {art.petals.map((petal, index) => (
        <g key={index} transform={`rotate(${petal.rotate} ${petal.cx} ${petal.cy})`} opacity="0.66">
          <ellipse cx={petal.cx} cy={petal.cy} rx={petal.r} ry={petal.r * 0.34} fill={flower} />
          <ellipse cx={petal.cx} cy={petal.cy} rx={petal.r * 0.42} ry={petal.r * 0.18} fill="#DCC58F" />
        </g>
      ))}
      {art.flakes.map((flake, index) => (
        <polygon key={index} points={flake.points} fill={flake.fill} opacity={flake.opacity} />
      ))}
      {art.bubbles.map((bubble, index) => (
        <circle
          key={index}
          cx={bubble.cx}
          cy={bubble.cy}
          r={bubble.r}
          fill="none"
          stroke="#FFFDF4"
          strokeWidth="1"
          opacity={bubble.opacity}
        />
      ))}
      <rect width="400" height="400" fill={`url(#${gradientId}-gloss)`} />
      <ellipse cx="110" cy="80" rx="120" ry="42" fill="#FFFFFF" opacity="0.18" transform="rotate(-22 110 80)" />
    </svg>
  )
}
