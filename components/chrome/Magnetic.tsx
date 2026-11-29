'use client'

import type { ButtonHTMLAttributes, ReactNode } from 'react'
import Link from 'next/link'

interface LinkProps {
  href: string
  children: ReactNode
  className?: string
  ariaLabel?: string
}

export function MagneticLink({ href, children, className = '', ariaLabel }: LinkProps) {
  return (
    <Link href={href} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  )
}

export function MagneticButton({
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={className} {...props}>
      {children}
    </button>
  )
}
