'use client'

import { useRef, useEffect, useState } from 'react'

interface SectionRevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right' | 'none'
}

export default function SectionReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: SectionRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay * 1000)
          observer.disconnect()
        }
      },
      { threshold: 0.1, rootMargin: '-80px' }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [delay])

  const getTransform = () => {
    if (!isMounted || isVisible) return 'translate3d(0,0,0)'
    if (direction === 'up') return 'translate3d(0,40px,0)'
    if (direction === 'down') return 'translate3d(0,-40px,0)'
    if (direction === 'left') return 'translate3d(40px,0,0)'
    if (direction === 'right') return 'translate3d(-40px,0,0)'
    return 'translate3d(0,0,0)'
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: !isMounted || isVisible ? 1 : 0,
        transform: getTransform(),
        transition: `opacity 0.6s ease ${delay}s, transform 0.6s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  )
}
