'use client'

import { useMemo } from 'react'
import { hashSeed, mulberry32 } from '@/lib/utils/format'

interface SuspendedWorldProps {
  lowPower: boolean
  inFlow?: boolean
}

interface Flake {
  x: number
  y: number
  size: number
  rotate: number
  fill: string
}

interface Flower {
  x: number
  y: number
  scale: number
  rotate: number
}

function FlowerShape({ x, y, scale, rotate }: Flower) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} opacity="0.72">
      <path d="M0 0 C -6 -20, -24 -26, -18 -44 C -4 -40, 2 -24, 0 0" fill="#6B7647" />
      <path d="M0 0 C 8 -18, 26 -22, 20 -40 C 6 -36, -2 -20, 0 0" fill="#7C8853" />
      {Array.from({ length: 5 }, (_, index) => (
        <ellipse
          key={index}
          cx="0"
          cy="-14"
          rx="6"
          ry="13"
          fill={index % 2 === 0 ? '#D8BE8A' : '#B99A6C'}
          transform={`rotate(${index * 72})`}
        />
      ))}
      <circle cx="0" cy="0" r="4.5" fill="#5D4A2B" />
    </g>
  )
}

export function SuspendedWorld({ lowPower, inFlow = false }: SuspendedWorldProps) {
  const data = useMemo(() => {
    const random = mulberry32(hashSeed('suspended-world'))
    const flake = (large: boolean): Flake => {
      const x = random() * 1000
      const y = random() * 700
      const size = large ? 12 + random() * 20 : 4 + random() * 10
      return {
        x,
        y,
        size,
        rotate: random() * 180,
        fill: random() > 0.3 ? '#E7C46C' : '#FFF1B8',
      }
    }
    return {
      farBubbles: Array.from({ length: lowPower ? 9 : 20 }, () => ({
        x: random() * 1000,
        y: random() * 700,
        r: 1.5 + random() * 4,
      })),
      midFlakes: Array.from({ length: lowPower ? 5 : 11 }, () => flake(false)),
      nearFlakes: Array.from({ length: lowPower ? 2 : 6 }, () => flake(true)),
      flowers: Array.from({ length: lowPower ? 2 : 4 }, () => ({
        x: 90 + random() * 820,
        y: 90 + random() * 520,
        scale: 0.7 + random() * 0.8,
        rotate: random() * 140 - 70,
      })),
      nearBubbles: Array.from({ length: lowPower ? 2 : 5 }, () => ({
        x: random() * 1000,
        y: random() * 700,
        r: 14 + random() * 28,
      })),
    }
  }, [lowPower])

  return (
    <div className={inFlow ? 'relative h-[46vh] min-h-[320px] overflow-hidden md:h-[70vh] md:min-h-[420px]' : 'absolute inset-0 overflow-hidden'}>
      <svg viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <filter id="near-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={lowPower ? 0 : 7} />
          </filter>
        </defs>

        <g className="suspended-far" opacity="0.5">
          {data.farBubbles.map((bubble, index) => (
            <circle key={index} cx={bubble.x} cy={bubble.y} r={bubble.r} fill="none" stroke="#FFFDF2" strokeWidth="1" />
          ))}
        </g>

        <g className="suspended-mid">
          {data.midFlakes.map((flake, index) => (
            <polygon
              key={index}
              points={`${flake.x},${flake.y} ${flake.x + flake.size},${flake.y - flake.size * 0.4} ${flake.x + flake.size * 0.6},${flake.y + flake.size * 0.55} ${flake.x - flake.size * 0.35},${flake.y + flake.size * 0.2}`}
              fill={flake.fill}
              opacity="0.8"
              transform={`rotate(${flake.rotate} ${flake.x} ${flake.y})`}
            />
          ))}
          {data.flowers.map((flower, index) => (
            <FlowerShape key={index} {...flower} />
          ))}
        </g>

        <g className="suspended-near" filter={lowPower ? undefined : 'url(#near-soft)'} opacity="0.62">
          {data.nearBubbles.map((bubble, index) => (
            <circle key={index} cx={bubble.x} cy={bubble.y} r={bubble.r} fill="#FFF8E4" fillOpacity="0.14" stroke="#FFFDF2" strokeWidth="1.5" />
          ))}
          {data.nearFlakes.map((flake, index) => (
            <polygon
              key={index}
              points={`${flake.x},${flake.y} ${flake.x + flake.size},${flake.y - flake.size * 0.4} ${flake.x + flake.size * 0.6},${flake.y + flake.size * 0.55} ${flake.x - flake.size * 0.35},${flake.y + flake.size * 0.2}`}
              fill={flake.fill}
              opacity="0.72"
              transform={`rotate(${flake.rotate} ${flake.x} ${flake.y})`}
            />
          ))}
        </g>
      </svg>

      <div className="pointer-events-none absolute inset-0">
        <p className="dive-story absolute left-[8%] top-[18%] max-w-[14ch] bg-paper/75 px-4 py-3 display text-xl leading-tight backdrop-blur-sm md:left-[8%] md:top-[20%] md:max-w-[15ch] md:text-4xl">
          Beneath the surface, colour keeps moving.
        </p>
        <p className="dive-story absolute right-[6%] top-[45%] max-w-[15ch] bg-paper/75 px-4 py-3 display text-xl leading-tight backdrop-blur-sm md:right-[8%] md:top-[46%] md:max-w-[16ch] md:text-4xl">
          Gold leaf finds a place to rest.
        </p>
        <p className="dive-story absolute left-[10%] top-[72%] max-w-[16ch] bg-paper/75 px-4 py-3 display text-xl leading-tight backdrop-blur-sm md:left-[12%] md:top-[70%] md:max-w-[17ch] md:text-4xl">
          A flower, held exactly where it fell.
        </p>
      </div>
    </div>
  )
}
