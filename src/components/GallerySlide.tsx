/**
 * GallerySlide — "Sonrisas reales": los reels de @risusdental, reproducibles
 * dentro del sitio.
 *
 *  - Desktop: coverflow 3D. El reel del centro se reproduce en loop (preview
 *    muda de 5 s, ~150 KB); los costados muestran la portada. Arrastrar,
 *    click en un costado o flechas para navegar. Autoavance cada 7 s.
 *  - Mobile: carrusel horizontal con scroll-snap; el reel centrado se
 *    reproduce solo.
 *  - Click en "Ver con sonido" → reproductor con el reel completo + texto.
 *
 * Videos: public/instagram/video/<id>.mp4 (540p H.264, faststart) y
 * public/instagram/preview/<id>.mp4. Sólo se descargan cuando hacen falta.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useIsMobile } from '../hooks/useIsMobile'

interface Props { active: boolean }

interface Reel {
  id: string
  /** Primera línea del caption */
  title: string
  /** Extracto del caption original */
  caption: string
  tag: string
  cover: string
  preview: string
  video: string
  href: string
}

const IG = 'https://www.instagram.com/risusdental'
const reel = (id: string, title: string, tag: string, caption: string): Reel => ({
  id, title, tag, caption,
  cover:   `/instagram/${id}.webp`,
  preview: `/instagram/preview/${id}.mp4`,
  video:   `/instagram/video/${id}.mp4`,
  href:    `${IG}/reel/${id}/`,
})

/* Portadas, videos y textos del Instagram público del consultorio. */
const REELS: Reel[] = [
  reel('DRnATQHgCOH', 'Cuando la vergüenza te frena…', 'Sin juicios',
    '…pero tus ganas de mejorar son más fuertes. Muchísimas personas sienten lo mismo: piensan que su boca “está muy mal” y eso las paraliza. Pero la verdad es que no necesitás justificarte ni sentir culpa.'),
  reel('DcjmJKXBCLv', 'Odontología con amor 🩷🦷', 'Risus',
    'Porque para mí, hacer odontología también es escuchar, explicar, acompañar y dar lo mejor en cada consulta. Esa es, quizás, la forma más simple de definir lo que es Risus. 💖'),
  reel('DfSsKx3hWGb', '🚩 ¿Cuántas red flags tiene tu boca?', 'Test',
    'Sangrado de encías, dolor o controles que venís postergando… 👀 Hacé el test y descubrí cuántas señales te está dando tu salud bucal. Spoiler: no hace falta que te duela para pedir un turno.'),
  reel('DWY6wMUhvfe', '¿Tu mandíbula se siente “trabada”?', 'Ortodoncia',
    'Podría ser una mordida profunda. Más allá de la estética, la sobremordida afecta la funcionalidad de tu boca: cuando los dientes superiores cubren demasiado a los inferiores, la mandíbula no puede avanzar correctamente.'),
  reel('DeuaSyoBF7f', 'Tu sonrisa necesita una rutina 🦷✨', 'Higiene',
    'Tres momentos clave para cepillarte los dientes: después del desayuno, después del almuerzo y, fundamentalmente, antes de dormir. Sumale hilo dental y ya estás un paso más cerca de una boca saludable.'),
  reel('DdG5QqdhOV-', '¿Te cuesta sonreír sin taparte la boca?', 'Ortodoncia',
    'Antes de hablar de presupuestos, para mí es fundamental que entiendas qué está pasando en tu boca y cómo podemos corregirlo. Porque una buena decisión empieza con un buen diagnóstico.'),
  reel('DfAqqAXB9Cn', '¡Los dientes no cuentan toda la historia!', 'Ortodoncia',
    'Para planificar un tratamiento de ortodoncia no alcanza con mirar cómo están alineados los dientes: también es fundamental evaluar la relación entre los maxilares y las bases óseas para llegar a un diagnóstico completo.'),
  reel('DdodP6mBgDc', 'Si no le hacés caso a tu odontólogo… capaz a Catriel sí', 'Humor',
    'La higiene bucal es clave y, aparentemente, Catriel tiene un mensaje bastante claro para ustedes: no sean mugrientos, mi amor. 😂 Así que ya sabés: cepillo, pasta y a dejar esa boca impecable. 💅✨'),
  reel('DchBQdvh_5E', 'Fact odontológico que capaz necesitabas escuchar hoy', 'Higiene',
    'Irte a dormir sin lavarte los dientes… bueno, después de este video ya no vas a poder decir que no sabías. 😭 Cepillate los dientes, cuidá esa sonrisa y después sí… dulces y limpios sueños. 🌙✨'),
]

const N = REELS.length
const wrap = (i: number) => ((i % N) + N) % N
/** Distancia circular de i a cur, en [-N/2, N/2] */
const circ = (i: number, cur: number) => {
  let d = wrap(i - cur)
  if (d > N / 2) d -= N
  return d
}

const SPRING = { type: 'spring', stiffness: 220, damping: 30, mass: 0.9 } as const
const AUTOPLAY_MS = 7000

const IG_GRADIENT = 'linear-gradient(135deg,#f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)'

function PlayIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor" /></svg>
  )
}
function Chevron({ dir }: { dir: -1 | 1 }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d={dir < 0 ? 'M10 3L5 8l5 5' : 'M6 3l5 5-5 5'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const roundBtn: React.CSSProperties = {
  width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
  border: '1px solid rgba(255,255,255,0.28)', background: 'rgba(255,255,255,0.08)',
  color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  transition: 'background .2s, border-color .2s, transform .2s',
}

const pillBtn: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 10,
  borderRadius: 999, padding: '13px 22px', border: 'none', cursor: 'pointer',
  fontFamily: 'inherit', fontSize: 11, fontWeight: 800, letterSpacing: '0.16em',
  textTransform: 'uppercase', textDecoration: 'none', whiteSpace: 'nowrap',
}

// ═════════════════════════════════════════════════════════════════════════════
export function GallerySlide({ active }: Props) {
  const isMobile = useIsMobile()
  const [cur, setCur] = useState(0)
  const [open, setOpen] = useState<number | null>(null)

  const go = useCallback((i: number) => setCur(wrap(i)), [])
  const close = useCallback(() => setOpen(null), [])
  const nav = useCallback((d: -1 | 1) => {
    setOpen(o => (o === null ? o : wrap(o + d)))
    setCur(c => wrap(c + d))
  }, [])

  return (
    <>
      {isMobile
        ? <MobileReels active={active && open === null} cur={cur} setCur={setCur} onOpen={setOpen} />
        : <DesktopCoverflow active={active} cur={cur} go={go} onOpen={setOpen} paused={open !== null} />}

      <AnimatePresence>
        {open !== null && (
          <ReelPlayer key="player" index={open} isMobile={isMobile} onClose={close} onNav={nav} />
        )}
      </AnimatePresence>
    </>
  )
}

// ── Desktop ──────────────────────────────────────────────────────────────────
function DesktopCoverflow({
  active, cur, go, onOpen, paused,
}: { active: boolean; cur: number; go: (i: number) => void; onOpen: (i: number) => void; paused: boolean }) {
  const [hover, setHover] = useState(false)
  // En pantallas angostas sólo un reel a cada lado, para no tapar el texto
  const narrow = useIsMobile(1200)
  const drag = useRef<{ x: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)
  const r = REELS[cur]

  // Autoavance (se frena con hover, con el reproductor abierto o fuera del slide)
  const running = active && !hover && !paused
  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => go(cur + 1), AUTOPLAY_MS)
    return () => clearTimeout(t)
  }, [running, cur, go])

  const onPointerDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, moved: false } }
  const onPointerMove = (e: React.PointerEvent) => {
    if (drag.current && Math.abs(e.clientX - drag.current.x) > 8) drag.current.moved = true
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    suppressClick.current = d.moved
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1))
  }

  return (
    <div className={`absolute inset-0 z-10 pointer-events-none ${active ? 'visible' : 'invisible'}`}>
      <motion.div
        initial={false}
        animate={{ opacity: active ? 1 : 0, y: active ? 0 : 30 }}
        transition={{ duration: active ? 0.7 : 0.25, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'absolute', inset: 0,
          display: 'grid', gridTemplateColumns: 'minmax(280px, 30%) 1fr',
          padding: 'clamp(80px, 11vh, 120px) clamp(24px, 4vw, 64px) clamp(70px, 9vh, 96px)',
          gap: 'clamp(16px, 2vw, 32px)',
        }}
      >
        {/* ── Columna izquierda: titular + reel activo ── */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 'clamp(14px, 2vh, 22px)', pointerEvents: 'auto', position: 'relative', zIndex: 2 }}>
          <p style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.42em', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', margin: 0 }}>
            Risus Dental · Reels
          </p>
          <h2 style={{ fontSize: 'clamp(2.6rem, 4.6vw, 5rem)', fontWeight: 900, color: '#fff', letterSpacing: '-0.04em', lineHeight: 0.88, margin: 0, textShadow: '0 4px 40px rgba(0,0,0,0.3)' }}>
            SONRISAS<br />REALES
          </h2>

          <div style={{ minHeight: 'clamp(150px, 22vh, 200px)', position: 'relative' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <span style={{ alignSelf: 'flex-start', fontSize: 10, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#fff', background: '#EC3B79', borderRadius: 999, padding: '4px 12px' }}>
                  {r.tag}
                </span>
                <h3 style={{ fontSize: 'clamp(1.15rem, 1.6vw, 1.5rem)', fontWeight: 800, color: '#fff', margin: 0, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
                  {r.title}
                </h3>
                <p style={{ fontSize: 'clamp(0.85rem, 1vw, 0.98rem)', lineHeight: 1.6, color: 'rgba(255,255,255,0.8)', margin: 0, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {r.caption}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button onClick={() => onOpen(cur)} style={{ ...pillBtn, background: '#fff', color: '#EC3B79', boxShadow: '0 8px 30px rgba(0,0,0,0.25)' }}>
              <PlayIcon /> Ver con sonido
            </button>
            <a href={`${IG}/`} target="_blank" rel="noopener noreferrer" style={{ ...pillBtn, background: IG_GRADIENT, color: '#fff' }}>
              @risusdental
            </a>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button aria-label="Reel anterior" onClick={() => go(cur - 1)} style={roundBtn}><Chevron dir={-1} /></button>
            <button aria-label="Reel siguiente" onClick={() => go(cur + 1)} style={roundBtn}><Chevron dir={1} /></button>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.7)', fontVariantNumeric: 'tabular-nums', letterSpacing: '0.08em' }}>
              {String(cur + 1).padStart(2, '0')} <span style={{ opacity: 0.5 }}>/ {String(N).padStart(2, '0')}</span>
            </span>
            {/* Progreso del autoavance */}
            <span style={{ flex: 1, maxWidth: 120, height: 2, background: 'rgba(255,255,255,0.18)', borderRadius: 2, overflow: 'hidden' }}>
              <motion.span
                key={`${cur}-${running}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: running ? 1 : 0 }}
                transition={{ duration: running ? AUTOPLAY_MS / 1000 : 0.2, ease: 'linear' }}
                style={{ display: 'block', height: '100%', background: '#fff', transformOrigin: 'left' }}
              />
            </span>
          </div>
        </div>

        {/* ── Escenario 3D ── */}
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={() => { drag.current = null }}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          style={{
            position: 'relative', zIndex: 1, pointerEvents: 'auto', touchAction: 'pan-y', userSelect: 'none',
            perspective: 1400, perspectiveOrigin: '50% 50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            minHeight: 0,
          }}
        >
          {REELS.map((it, i) => {
            const d = circ(i, cur)
            const ad = Math.abs(d)
            const isCur = d === 0
            const visible = ad <= (narrow ? 1 : 2)
            return (
              <motion.div
                key={it.id}
                initial={false}
                animate={{
                  x: `${Math.sign(d) * (ad === 1 ? 56 : ad === 2 ? 88 : 110)}%`,
                  rotateY: isCur ? 0 : d < 0 ? 38 : -38,
                  scale: isCur ? 1 : ad === 1 ? 0.8 : 0.64,
                  opacity: visible ? 1 : 0,
                }}
                transition={SPRING}
                onClick={() => {
                  if (suppressClick.current) { suppressClick.current = false; return }
                  if (isCur) onOpen(i)
                  else go(i)
                }}
                style={{
                  position: 'absolute',
                  height: 'min(100%, 620px)',
                  aspectRatio: '9 / 16',
                  borderRadius: 22,
                  overflow: 'hidden',
                  zIndex: 10 - ad,
                  cursor: 'pointer',
                  pointerEvents: visible ? 'auto' : 'none',
                  boxShadow: isCur
                    ? '0 40px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.18)'
                    : '0 20px 50px rgba(0,0,0,0.4)',
                  background: '#111',
                }}
              >
                <img src={it.cover} alt={it.title} draggable={false} loading={ad <= 2 ? 'eager' : 'lazy'} decoding="async"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                {isCur && active && !paused && (
                  <video
                    key={it.preview}
                    src={it.preview}
                    poster={it.cover}
                    muted loop playsInline autoPlay preload="auto"
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                )}
                {/* velo para los costados */}
                <motion.div
                  initial={false}
                  animate={{ opacity: isCur ? 0 : 0.35 + ad * 0.12 }}
                  transition={{ duration: 0.4 }}
                  style={{ position: 'absolute', inset: 0, background: '#0a0420', pointerEvents: 'none' }}
                />
                {isCur && <ActiveOverlay tag={it.tag} />}
              </motion.div>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}

function ActiveOverlay({ tag }: { tag: string }) {
  return (
    <div className="reel-active-overlay" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 14 }}>
      <style>{`
        .reel-active-overlay .reel-play { opacity: 0; transform: scale(.85); transition: opacity .3s, transform .4s cubic-bezier(.34,1.56,.64,1); }
        .reel-active-overlay:hover .reel-play { opacity: 1; transform: scale(1); }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#fff', background: 'rgba(0,0,0,0.45)', borderRadius: 999, padding: '4px 10px' }}>{tag}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 9, fontWeight: 800, letterSpacing: '0.14em', color: '#fff', background: 'rgba(0,0,0,0.45)', borderRadius: 999, padding: '4px 10px' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ff3b5c', boxShadow: '0 0 8px #ff3b5c' }} /> REEL
        </span>
      </div>
      <div className="reel-play" style={{ alignSelf: 'center', display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.95)', color: '#EC3B79', borderRadius: 999, padding: '12px 20px', fontSize: 11, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', boxShadow: '0 10px 30px rgba(0,0,0,0.35)' }}>
        <PlayIcon /> Ver con sonido
      </div>
      <span />
    </div>
  )
}

// ── Mobile ───────────────────────────────────────────────────────────────────
function MobileReels({
  active, cur, setCur, onOpen,
}: { active: boolean; cur: number; setCur: (i: number) => void; onOpen: (i: number) => void }) {
  const rowRef = useRef<HTMLDivElement>(null)
  const raf = useRef(0)

  const onScroll = () => {
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      const row = rowRef.current
      if (!row) return
      const center = row.scrollLeft + row.clientWidth / 2
      let best = 0, bestD = Infinity
      Array.from(row.children).forEach((c, i) => {
        const el = c as HTMLElement
        const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - center)
        if (d < bestD) { bestD = d; best = i }
      })
      setCur(best)
    })
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const scrollTo = (i: number) => {
    const row = rowRef.current
    const el = row?.children[i] as HTMLElement | undefined
    if (row && el) row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' })
  }

  // Si el reproductor cambió de reel, centrar ese en el carrusel
  useEffect(() => { scrollTo(cur) }, [cur])

  const r = REELS[cur]

  return (
    <div style={{ position: 'relative', zIndex: 10, width: '100%', padding: '88px 0 56px' }}>
      <style>{`.reels-row::-webkit-scrollbar{display:none}`}</style>
      <div style={{ padding: '0 20px 20px' }}>
        <p style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.38em', color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', margin: '0 0 8px' }}>
          Risus Dental · Reels
        </p>
        <h2 style={{ fontSize: 'clamp(2.3rem, 11vw, 3rem)', fontWeight: 900, color: '#fff', letterSpacing: '-0.04em', lineHeight: 0.9, margin: 0 }}>
          SONRISAS<br />REALES
        </h2>
      </div>

      <div
        ref={rowRef}
        className="reels-row"
        onScroll={onScroll}
        style={{
          display: 'flex', gap: 12, overflowX: 'auto', scrollSnapType: 'x mandatory',
          padding: '8px 19vw 18px', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch',
        }}
      >
        {REELS.map((it, i) => {
          const isCur = i === cur
          return (
            <div
              key={it.id}
              onClick={() => (isCur ? onOpen(i) : scrollTo(i))}
              style={{
                flex: '0 0 62vw', aspectRatio: '9 / 16', scrollSnapAlign: 'center',
                position: 'relative', borderRadius: 20, overflow: 'hidden', background: '#111',
                transform: isCur ? 'scale(1)' : 'scale(0.9)',
                opacity: isCur ? 1 : 0.6,
                transition: 'transform .45s cubic-bezier(.16,1,.3,1), opacity .45s',
                boxShadow: isCur ? '0 24px 60px rgba(0,0,0,0.45)' : 'none',
              }}
            >
              <img src={it.cover} alt={it.title} loading={Math.abs(i - cur) <= 1 ? 'eager' : 'lazy'} decoding="async"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              {isCur && active && (
                <video key={it.preview} src={it.preview} poster={it.cover} muted loop playsInline autoPlay preload="auto"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              )}
              {isCur && (
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 14, display: 'flex', justifyContent: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'rgba(255,255,255,0.95)', color: '#EC3B79', borderRadius: 999, padding: '9px 15px', fontSize: 10, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', boxShadow: '0 8px 24px rgba(0,0,0,0.35)' }}>
                    <PlayIcon size={12} /> Ver con sonido
                  </span>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 16 }}>
        {REELS.map((it, i) => (
          <button key={it.id} aria-label={`Reel ${i + 1}`} onClick={() => scrollTo(i)}
            style={{ width: i === cur ? 22 : 7, height: 7, borderRadius: 7, border: 'none', padding: 0, background: i === cur ? '#fff' : 'rgba(255,255,255,0.35)', transition: 'width .3s, background .3s' }} />
        ))}
      </div>

      <div style={{ padding: '0 20px', minHeight: 130 }}>
        <span style={{ display: 'inline-block', fontSize: 9, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#fff', background: '#EC3B79', borderRadius: 999, padding: '3px 10px', marginBottom: 8 }}>{r.tag}</span>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', margin: '0 0 6px', lineHeight: 1.2 }}>{r.title}</h3>
        <p style={{ fontSize: 14, lineHeight: 1.55, color: 'rgba(255,255,255,0.82)', margin: 0, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{r.caption}</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', padding: '20px 16px 0' }}>
        <a href={`${IG}/`} target="_blank" rel="noopener noreferrer" style={{ ...pillBtn, background: IG_GRADIENT, color: '#fff', padding: '13px 24px' }}>
          Seguinos en Instagram · @risusdental
        </a>
      </div>
    </div>
  )
}

// ── Reproductor (desktop + mobile) ───────────────────────────────────────────
function ReelPlayer({
  index, isMobile, onClose, onNav,
}: { index: number; isMobile: boolean; onClose: () => void; onNav: (d: -1 | 1) => void }) {
  const r = REELS[index]
  const videoRef = useRef<HTMLVideoElement>(null)

  // Teclado y rueda: que no los agarre el slider de fondo
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.stopImmediatePropagation()
        e.preventDefault()
      }
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onNav(-1)
      if (e.key === 'ArrowRight') onNav(1)
      if (e.key === ' ') {
        const v = videoRef.current
        if (v) { if (v.paused) v.play().catch(() => {}); else v.pause() }
      }
    }
    const stopWheel = (e: WheelEvent) => e.stopImmediatePropagation()
    window.addEventListener('keydown', onKey, { capture: true })
    window.addEventListener('wheel', stopWheel, { capture: true })
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey, { capture: true })
      window.removeEventListener('wheel', stopWheel, { capture: true })
      document.body.style.overflow = prevOverflow
    }
  }, [onClose, onNav])

  const video = (
    <video
      ref={videoRef}
      key={r.video}
      src={r.video}
      poster={r.cover}
      autoPlay
      playsInline
      controls
      preload="auto"
      onEnded={() => onNav(1)}
      style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000', display: 'block' }}
    />
  )

  const info = (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#fff', background: '#EC3B79', borderRadius: 999, padding: '4px 12px' }}>{r.tag}</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.45)', fontVariantNumeric: 'tabular-nums' }}>
          {String(index + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
        </span>
      </div>
      <h3 style={{ fontSize: isMobile ? '1.2rem' : 'clamp(1.4rem, 2.2vw, 2rem)', fontWeight: 900, color: '#fff', margin: 0, lineHeight: 1.1, letterSpacing: '-0.03em' }}>{r.title}</h3>
      <p style={{ fontSize: isMobile ? 14 : 'clamp(0.88rem, 1.05vw, 1rem)', lineHeight: 1.7, color: 'rgba(255,255,255,0.85)', margin: 0 }}>{r.caption}</p>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <button aria-label="Reel anterior" onClick={() => onNav(-1)} style={roundBtn}><Chevron dir={-1} /></button>
        <button aria-label="Reel siguiente" onClick={() => onNav(1)} style={roundBtn}><Chevron dir={1} /></button>
        <a href={r.href} target="_blank" rel="noopener noreferrer" style={{ ...pillBtn, background: IG_GRADIENT, color: '#fff', padding: '12px 18px' }}>
          Ver en Instagram →
        </a>
      </div>
    </>
  )

  const closeBtn = (
    <button aria-label="Cerrar" onClick={onClose} style={{ ...roundBtn, position: 'absolute', top: 14, right: 14, zIndex: 5, background: 'rgba(0,0,0,0.55)' }}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="white" strokeWidth="2" strokeLinecap="round" /></svg>
    </button>
  )

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 400,
        background: 'rgba(8,3,20,0.9)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: isMobile ? 0 : 'clamp(16px, 4vh, 48px)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        onClick={e => e.stopPropagation()}
        style={isMobile ? {
          position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#000',
        } : {
          position: 'relative', display: 'flex', gap: 'clamp(16px, 2vw, 28px)', alignItems: 'stretch',
          height: 'min(88vh, 860px)', maxWidth: 'min(1100px, 94vw)',
        }}
      >
        {isMobile ? (
          <>
            {closeBtn}
            <div style={{ flex: 1, minHeight: 0 }}>{video}</div>
            <div style={{ padding: '16px 18px 22px', display: 'flex', flexDirection: 'column', gap: 10, background: 'linear-gradient(180deg,#140826,#0a0418)', maxHeight: '42%', overflowY: 'auto' }}>
              {info}
            </div>
          </>
        ) : (
          <>
            <div style={{ position: 'relative', height: '100%', aspectRatio: '9 / 16', borderRadius: 22, overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.6)', flexShrink: 0 }}>
              {video}
            </div>
            <div style={{
              position: 'relative', width: 'clamp(280px, 30vw, 400px)', alignSelf: 'center',
              display: 'flex', flexDirection: 'column', gap: 16,
              background: 'rgba(28,12,46,0.92)', border: '1px solid rgba(255,255,255,0.12)',
              boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
              borderRadius: 22, padding: '28px 26px',
            }}>
              {info}
            </div>
            {closeBtn}
          </>
        )}
      </motion.div>
    </motion.div>
  )
}
