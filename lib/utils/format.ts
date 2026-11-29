export function formatINR(n: number): string {
  const safe = Number.isFinite(n) ? Math.round(n) : 0
  return `₹${safe.toLocaleString('en-IN')}`
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function hashSeed(s: string): number {
  let hash = 2166136261
  for (let index = 0; index < s.length; index += 1) {
    hash ^= s.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function mulberry32(seed: number): () => number {
  let value = seed >>> 0
  return () => {
    value = (value + 0x6d2b79f5) >>> 0
    let t = value
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function clamp(n: number, min: number, max: number): number {
  if (min > max) return clamp(n, max, min)
  return Math.min(Math.max(n, min), max)
}
