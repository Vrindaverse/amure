'use client'

import { useEffect, useState } from 'react'

export interface DeviceProfile {
  ready: boolean
  staticMode: boolean
  lowPower: boolean
  coarsePointer: boolean
  isMobile: boolean
}

const initialProfile: DeviceProfile = {
  ready: false,
  staticMode: true,
  lowPower: true,
  coarsePointer: true,
  isMobile: true,
}

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(initialProfile)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarse = window.matchMedia('(pointer: coarse)')
    const mobile = window.matchMedia('(max-width: 767px)')

    const measure = () => {
      const nav = navigator as Navigator & { deviceMemory?: number }
      const cores = nav.hardwareConcurrency ?? 8
      const memory = nav.deviceMemory ?? 8
      const isMobile = mobile.matches
      setProfile({
        ready: true,
        staticMode: reduce.matches,
        lowPower: isMobile || cores <= 4 || memory <= 4,
        coarsePointer: coarse.matches,
        isMobile,
      })
    }

    measure()
    reduce.addEventListener('change', measure)
    coarse.addEventListener('change', measure)
    mobile.addEventListener('change', measure)
    return () => {
      removeEventListenerSafe(reduce, 'change', measure)
      removeEventListenerSafe(coarse, 'change', measure)
      removeEventListenerSafe(mobile, 'change', measure)
    }
  }, [])

  return profile
}

function removeEventListenerSafe(query: MediaQueryList, type: 'change', listener: () => void) {
  if (typeof query.removeEventListener === 'function') query.removeEventListener(type, listener)
}
