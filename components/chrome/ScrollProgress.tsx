'use client'

import { motion, useScroll, useSpring } from 'framer-motion'
import { useDeviceProfile } from '@/lib/hooks/useDeviceProfile'

export function ScrollProgress() {
  const { staticMode } = useDeviceProfile()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 })

  return (
    <motion.div
      className="fixed left-0 top-0 z-[160] h-[3px] w-full origin-left bg-gradient-to-r from-sage via-hickory to-brooklyn"
      style={{ scaleX: staticMode ? scrollYProgress : scaleX }}
      aria-hidden="true"
    />
  )
}
