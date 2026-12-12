import { useEffect, useRef, useState } from 'react'

/**
 * HeartCursor — se mantiene la flecha nativa del sistema y un corazón la
 * acompaña abajo a la derecha.
 *
 *  - rAF a la frecuencia del monitor (60/120 Hz) con lerp + inclinación según
 *    la velocidad → se siente "líquido".
 *  - El loop se duerme cuando el corazón llega a destino (0 CPU en reposo).
 *  - Sobre links/botones el corazón crece y late más rápido.
 *  - Click → mini explosión de corazones.
 *  - Sólo con mouse/trackpad (pointer: fine). En touch no se monta.
 */

const OFFSET_X = 14
const OFFSET_Y = 16
const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, label, summary, .cursor-pointer'

const HEART_PATH =
  'M12 21s-7.5-4.6-10-9.3C.3 8.4 2.1 4.5 5.9 4.1c2.2-.2 3.8.9 4.6 2.1.2.3.6.3.8 0 .8-1.2 2.4-2.3 4.6-2.1 3.8.4 5.6 4.3 3.9 7.6C19.5 16.4 12 21 12 21z'

export function HeartCursor() {
  const [enabled] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  )
  const wrapRef  = useRef<HTMLDivElement>(null)
  const heartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled) return
    const wrap = wrapRef.current
    const heart = heartRef.current
    if (!wrap || !heart) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ease = reduced ? 1 : 0.2

    let x = -100, y = -100, tx = -100, ty = -100
    let tilt = 0
    let raf = 0
    let running = false
    let shown = false

    const tick = () => {
      const dx = tx - x
      const dy = ty - y
      x += dx * ease
      y += dy * ease
      // inclinación proporcional a la velocidad horizontal, suavizada
      tilt += (Math.max(-28, Math.min(28, dx * 0.9)) - tilt) * 0.15
      wrap.style.transform = `translate3d(${x + OFFSET_X}px, ${y + OFFSET_Y}px, 0) rotate(${tilt}deg)`

      if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1 && Math.abs(tilt) < 0.1) {
        running = false
        return
      }
      raf = requestAnimationFrame(tick)
    }
    const wake = () => {
      if (!running) { running = true; raf = requestAnimationFrame(tick) }
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      tx = e.clientX; ty = e.clientY
      if (!shown) {
        x = tx; y = ty; shown = true
        wrap.style.opacity = '1'
      }
      const hot = !!(e.target as Element | null)?.closest?.(INTERACTIVE)
      heart.dataset.hot = hot ? '1' : '0'
      wake()
    }
    const onLeave = () => { shown = false; wrap.style.opacity = '0' }

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      heart.dataset.press = '1'
      if (reduced) return
      // mini explosión: 5 corazoncitos que suben y se desvanecen
      for (let i = 0; i < 5; i++) {
        const p = document.createElement('div')
        const ang = (-90 + (i - 2) * 28 + (Math.random() * 14 - 7)) * Math.PI / 180
        const dist = 26 + Math.random() * 22
        p.className = 'heart-cursor-burst'
        p.style.left = `${e.clientX + OFFSET_X}px`
        p.style.top = `${e.clientY + OFFSET_Y}px`
        p.style.setProperty('--dx', `${Math.cos(ang) * dist}px`)
        p.style.setProperty('--dy', `${Math.sin(ang) * dist}px`)
        p.style.setProperty('--s', `${0.45 + Math.random() * 0.4}`)
        p.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24"><path d="${HEART_PATH}" fill="${i % 2 ? '#FAB0EA' : '#EC3B79'}"/></svg>`
        document.body.appendChild(p)
        p.addEventListener('animationend', () => p.remove(), { once: true })
      }
    }
    const onUp = () => { heart.dataset.press = '0' }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <style>{`
        .heart-cursor { position: fixed; top: 0; left: 0; z-index: 10000; pointer-events: none;
          opacity: 0; transition: opacity .25s ease; will-change: transform; }
        .heart-cursor__inner { width: 18px; height: 18px; transform-origin: 50% 60%;
          transition: transform .35s cubic-bezier(.34,1.56,.64,1), filter .3s;
          filter: drop-shadow(0 2px 6px rgba(236,59,121,.55)); }
        .heart-cursor__beat { width: 100%; height: 100%; animation: heart-cursor-beat 1.4s ease-in-out infinite; }
        .heart-cursor__inner[data-hot="1"] { transform: scale(1.45); filter: drop-shadow(0 3px 12px rgba(236,59,121,.8)); }
        .heart-cursor__inner[data-hot="1"] .heart-cursor__beat { animation-duration: .7s; }
        .heart-cursor__inner[data-press="1"] { transform: scale(.75); transition-duration: .12s; }
        @keyframes heart-cursor-beat {
          0%, 100% { transform: scale(1) } 15% { transform: scale(1.18) } 30% { transform: scale(.96) } 45% { transform: scale(1.1) }
        }
        .heart-cursor-burst { position: fixed; z-index: 10000; pointer-events: none; margin: -6px 0 0 -6px;
          animation: heart-cursor-burst .7s cubic-bezier(.16,1,.3,1) forwards; }
        @keyframes heart-cursor-burst {
          from { transform: translate(0,0) scale(var(--s)); opacity: 1 }
          to   { transform: translate(var(--dx), var(--dy)) scale(calc(var(--s) * .4)); opacity: 0 }
        }
        @media (prefers-reduced-motion: reduce) { .heart-cursor__beat { animation: none } }
      `}</style>
      <div ref={wrapRef} className="heart-cursor" aria-hidden="true">
        <div ref={heartRef} className="heart-cursor__inner" data-hot="0" data-press="0">
          <div className="heart-cursor__beat">
            <svg width="18" height="18" viewBox="0 0 24 24">
              <defs>
                <linearGradient id="hc-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#FF5FA2" />
                  <stop offset="1" stopColor="#EC3B79" />
                </linearGradient>
              </defs>
              <path d={HEART_PATH} fill="url(#hc-grad)" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    </>
  )
}
