/**
 * useInView — marca un elemento como "activo" sólo mientras está (cerca de)
 * la ventana.
 *
 * En mobile el Slider monta todas las secciones a la vez en una página
 * scrollable. Sin esto, las 8 secciones corren sus animaciones infinitas,
 * decodifican sus imágenes y montan sus iframes desde el primer frame.
 *
 * El `rootMargin` generoso hace que la sección ya esté animando antes de
 * entrar en pantalla, así el usuario nunca ve el "arranque".
 */
import { useState, useEffect, useRef } from 'react'

export function useInView<T extends HTMLElement>(
  rootMargin = '25% 0px 25% 0px',
  /**
   * Valor inicial, antes del primer callback del observer. Sirve para que la
   * sección visible al cargar (el hero) anime desde el frame cero en vez de
   * esperar al observer. Apenas llega el primer callback, manda el observer:
   * así el hero también se apaga cuando el usuario scrollea lejos.
   */
  initial = false,
): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(initial)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Sin soporte de IntersectionObserver → todo activo (comportamiento previo)
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [rootMargin])

  return [ref, inView]
}
