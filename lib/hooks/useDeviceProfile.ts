'use client'

import { useSyncExternalStore } from 'react'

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

interface Queries {
  reduce: MediaQueryList
  coarse: MediaQueryList
  mobile: MediaQueryList
}

let snapshot: DeviceProfile = initialProfile
let queries: Queries | null = null
const listeners = new Set<() => void>()

function measure() {
  if (typeof window === 'undefined') return

  const nav = window.navigator as Navigator & { deviceMemory?: number }
  const cores = nav.hardwareConcurrency ?? 8
  const memory = nav.deviceMemory ?? 8
  const isMobile = queries?.mobile.matches ?? false
  const next: DeviceProfile = {
    ready: true,
    staticMode: queries?.reduce.matches ?? true,
    lowPower: isMobile || cores <= 4 || memory <= 4,
    coarsePointer: queries?.coarse.matches ?? true,
    isMobile,
  }

  if (
    next.ready === snapshot.ready &&
    next.staticMode === snapshot.staticMode &&
    next.lowPower === snapshot.lowPower &&
    next.coarsePointer === snapshot.coarsePointer &&
    next.isMobile === snapshot.isMobile
  ) {
    return
  }

  snapshot = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)

  if (listeners.size === 1 && typeof window !== 'undefined') {
    queries = {
      reduce: window.matchMedia('(prefers-reduced-motion: reduce)'),
      coarse: window.matchMedia('(pointer: coarse)'),
      mobile: window.matchMedia('(max-width: 767px)'),
    }
    queries.reduce.addEventListener('change', measure)
    queries.coarse.addEventListener('change', measure)
    queries.mobile.addEventListener('change', measure)
    measure()
  }

  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && queries) {
      queries.reduce.removeEventListener('change', measure)
      queries.coarse.removeEventListener('change', measure)
      queries.mobile.removeEventListener('change', measure)
      queries = null
    }
  }
}

function getSnapshot() {
  return snapshot
}

function getServerSnapshot() {
  return initialProfile
}

export function useDeviceProfile(): DeviceProfile {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
