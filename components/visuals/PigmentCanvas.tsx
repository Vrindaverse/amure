'use client'

import { useEffect, useMemo, useRef, type PointerEvent } from 'react'
import { hashSeed, mulberry32 } from '@/lib/utils/format'

const colours = ['#94A26D', '#E7CE9D', '#CCA56B', '#A9735C']

interface PigmentCanvasProps {
  lowPower: boolean
  staticMode: boolean
  running?: boolean
  className?: string
}

interface Ribbon {
  y: number
  amplitude: number
  frequency: number
  speed: number
  phase: number
  width: number
  colour: string
}

interface Bubble {
  x: number
  y: number
  radius: number
  speed: number
  opacity: number
}

export function PigmentCanvas({ lowPower, staticMode, running = true, className = '' }: PigmentCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerRef = useRef({ x: 0.5, y: 0.5 })
  const frameRef = useRef(0)
  const visibleRef = useRef(true)
  const runningRef = useRef(running)
  const startRef = useRef<() => void>(() => {})
  const stopRef = useRef<() => void>(() => {})

  const ribbons = useMemo<Ribbon[]>(() => {
    const random = mulberry32(hashSeed('amure-pigment'))
    return Array.from({ length: lowPower ? 5 : 10 }, (_, index) => ({
      y: 0.1 + random() * 0.8,
      amplitude: 0.04 + random() * 0.14,
      frequency: 1.2 + random() * 2.6,
      speed: 0.00025 + random() * 0.0008,
      phase: random() * Math.PI * 2,
      width: 14 + random() * 46,
      colour: colours[index % colours.length],
    }))
  }, [lowPower])

  const bubbles = useMemo<Bubble[]>(() => {
    const random = mulberry32(hashSeed('amure-bubbles'))
    return Array.from({ length: lowPower ? 10 : 26 }, () => ({
      x: random(),
      y: random(),
      radius: 1 + random() * 6,
      speed: 0.00002 + random() * 0.00008,
      opacity: 0.16 + random() * 0.4,
    }))
  }, [lowPower])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const context = canvas.getContext('2d')
    if (!context) return

    let width = 0
    let height = 0
    let lastDraw = 0
    let background: CanvasGradient | null = null

    const draw = (time: number) => {
      if (width === 0 || height === 0) return
      const seconds = staticMode ? 0 : time

      context.clearRect(0, 0, width, height)
      context.globalAlpha = 0.92
      if (background) context.fillStyle = background
      context.fillRect(0, 0, width, height)

      const pointerX = pointerRef.current.x * width
      const pointerY = pointerRef.current.y * height

      ribbons.forEach((ribbon) => {
        context.beginPath()
        const steps = lowPower ? 40 : 64
        for (let index = 0; index <= steps; index += 1) {
          const progress = index / steps
          const x = progress * width
          let y =
            ribbon.y * height +
            Math.sin(progress * ribbon.frequency * Math.PI * 2 + seconds * ribbon.speed + ribbon.phase) *
              ribbon.amplitude *
              height
          if (!staticMode) {
            const dx = x - pointerX
            const dy = y - pointerY
            const influence = Math.exp(-(dx * dx + dy * dy) / (width * height * 0.07))
            y += Math.sin(seconds * 0.0016 + progress * 9) * influence * 46
          }
          if (index === 0) context.moveTo(x, y)
          else context.lineTo(x, y)
        }
        context.lineCap = 'round'
        context.lineWidth = ribbon.width
        context.globalAlpha = lowPower ? 0.2 : 0.26
        context.strokeStyle = ribbon.colour
        context.stroke()
      })

      bubbles.forEach((bubble) => {
        const y = ((bubble.y * height - seconds * bubble.speed * height) % height + height) % height
        const x = bubble.x * width + (staticMode ? 0 : Math.sin(seconds * 0.0007 + bubble.y * 10) * 14)
        context.beginPath()
        context.arc(x, y, bubble.radius, 0, Math.PI * 2)
        context.globalAlpha = bubble.opacity
        context.strokeStyle = '#FFFDF4'
        context.lineWidth = 1.2
        context.stroke()
      })

      context.globalAlpha = 1
    }

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      width = rect.width
      height = rect.height
      const ratio = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.5)
      canvas.width = Math.max(1, Math.floor(width * ratio))
      canvas.height = Math.max(1, Math.floor(height * ratio))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      background = context.createLinearGradient(0, 0, width, height)
      background.addColorStop(0, '#FBF6EA')
      background.addColorStop(0.5, '#E7CE9D')
      background.addColorStop(1, '#CCA56B')
      draw(performance.now())
    }

    const isPaintable = () => {
      if (typeof wrap.checkVisibility === 'function') {
        return wrap.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
      }
      const style = window.getComputedStyle(wrap)
      return style.visibility !== 'hidden' && Number(style.opacity) > 0.01
    }

    const frameInterval = lowPower ? 1000 / 24 : 1000 / 30

    const loop = (time: number) => {
      if (time - lastDraw >= frameInterval && isPaintable()) {
        draw(time)
        lastDraw = time
      }
      frameRef.current = window.requestAnimationFrame(loop)
    }

    const start = () => {
      if (staticMode || !runningRef.current || frameRef.current !== 0 || !visibleRef.current) return
      frameRef.current = window.requestAnimationFrame(loop)
    }

    const stop = () => {
      if (frameRef.current === 0) return
      window.cancelAnimationFrame(frameRef.current)
      frameRef.current = 0
    }

    startRef.current = start
    stopRef.current = stop

    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = Boolean(entry?.isIntersecting)
        if (visibleRef.current) start()
        else stop()
      },
      { threshold: 0.05 },
    )
    observer.observe(wrap)

    const visibility = () => {
      if (document.hidden) stop()
      else start()
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(wrap)
    resize()
    start()
    document.addEventListener('visibilitychange', visibility)

    return () => {
      stop()
      startRef.current = () => {}
      stopRef.current = () => {}
      observer.disconnect()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [bubbles, lowPower, ribbons, staticMode])

  useEffect(() => {
    runningRef.current = running
    if (running) startRef.current()
    else stopRef.current()
  }, [running])

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    pointerRef.current = {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    }
  }

  return (
    <div ref={wrapRef} className={`absolute inset-0 ${className}`} onPointerMove={move}>
      <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
    </div>
  )
}
