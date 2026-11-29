'use client'

import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useDeviceProfile } from '@/lib/hooks/useDeviceProfile'

export function CustomCursor() {
  const { ready, staticMode, coarsePointer } = useDeviceProfile()
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 320, damping: 28, mass: 0.35 })
  const ringY = useSpring(y, { stiffness: 320, damping: 28, mass: 0.35 })
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!ready || staticMode || coarsePointer) return

    const move = (event: PointerEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)
      setVisible(true)
    }

    const leave = () => setVisible(false)

    window.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
    }
  }, [coarsePointer, ready, staticMode, x, y])

  if (!ready || staticMode || coarsePointer) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[150]" aria-hidden="true">
      <motion.div
        className="absolute h-9 w-9 rounded-full border border-brooklyn/80"
        style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
        animate={{ opacity: visible ? 0.85 : 0 }}
        transition={{ duration: 0.18 }}
      />
      <motion.div
        className="absolute h-1.5 w-1.5 rounded-full bg-ink"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.12 }}
      />
    </div>
  )
}
