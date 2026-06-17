'use client'

import { useEffect, useRef, useState } from 'react'
import './ScrollReveal.css'

export default function ScrollReveal({ children, delay = 0 }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.unobserve(el)
        }
      },
      // threshold 0 (reveal as soon as it enters) + a small bottom rootMargin so
      // it triggers slightly inside the viewport. A ratio-based threshold (e.g.
      // 0.15) breaks for sections taller than the viewport — on a phone a tall
      // section can never reach 15% visibility, so it would stay invisible.
      { threshold: 0, rootMargin: '0px 0px -10% 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${visible ? 'scroll-reveal--visible' : ''}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}
