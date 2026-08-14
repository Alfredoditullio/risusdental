import { useState, useEffect, useRef } from 'react'

export interface MousePosition {
  /** Normalized -1 to 1 */
  x: number
  y: number
  /** Smoothed/lerped values for fluid motion */
  smoothX: number
  smoothY: number
}

const ORIGIN: MousePosition = { x: 0, y: 0, smoothX: 0, smoothY: 0 }

/** Por debajo de esto el lerp ya llegó: cortamos el loop hasta el próximo move. */
const SETTLE_EPS = 0.0004

/**
 * useMouse — posición del mouse normalizada + versión suavizada.
 *
 * El rAF corre SÓLO mientras el valor suavizado se está acercando al target.
 * Con el mouse quieto el loop se detiene por completo (0% CPU) y se reanuda
 * en el próximo `mousemove`. Con `lerpFactor <= 0` o en dispositivos táctiles
 * no se engancha nada.
 */
export function useMouse(lerpFactor = 0.08): MousePosition {
  const [pos, setPos] = useState<MousePosition>(ORIGIN)
  const target  = useRef({ x: 0, y: 0 })
  const smooth  = useRef({ x: 0, y: 0 })
  const raf     = useRef<number>(0)
  const running = useRef(false)

  useEffect(() => {
    if (lerpFactor <= 0) return
    if (typeof window === 'undefined') return
    // Sin puntero fino (touch) no hay parallax que seguir
    if (window.matchMedia('(pointer: coarse)').matches) return

    const tick = () => {
      const dx = target.current.x - smooth.current.x
      const dy = target.current.y - smooth.current.y

      smooth.current.x += dx * lerpFactor
      smooth.current.y += dy * lerpFactor

      setPos({
        x: target.current.x,
        y: target.current.y,
        smoothX: smooth.current.x,
        smoothY: smooth.current.y,
      })

      if (Math.abs(dx) < SETTLE_EPS && Math.abs(dy) < SETTLE_EPS) {
        running.current = false   // llegamos: nos dormimos
        return
      }
      raf.current = requestAnimationFrame(tick)
    }

    const start = () => {
      if (running.current) return
      running.current = true
      raf.current = requestAnimationFrame(tick)
    }

    const handleMove = (e: MouseEvent) => {
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1
      target.current.y = (e.clientY / window.innerHeight) * 2 - 1
      start()
    }

    window.addEventListener('mousemove', handleMove, { passive: true })

    return () => {
      window.removeEventListener('mousemove', handleMove)
      cancelAnimationFrame(raf.current)
      running.current = false
    }
  }, [lerpFactor])

  return pos
}
