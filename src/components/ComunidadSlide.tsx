/**
 * ComunidadSlide — "El muro del amor".
 *
 * Reseñas REALES de Google (src/data/reviews.ts).
 *  - Desktop: titular + badge de Google a la izquierda, muro de columnas que
 *    se desplazan en vertical (CSS puro, pausado cuando el slide no está activo
 *    y al pasar el mouse).
 *  - Mobile: flujo normal de documento (la sección crece con el contenido),
 *    se muestran de a tandas con "Ver más".
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { useIsMobile } from '../hooks/useIsMobile'
import {
  REVIEWS, GOOGLE_RATING, GOOGLE_REVIEW_COUNT, GOOGLE_REVIEWS_URL,
  type Review,
} from '../data/reviews'

interface Props { active: boolean }

const ACCENTS = ['#EC3B79', '#9B59B6', '#1E8ED0', '#F39C12', '#00B894', '#E17055']

function initials(name: string) {
  const parts = name.replace(/\./g, '').split(/\s+/).filter(Boolean)
  const first = Array.from(parts[0] ?? '?')[0] ?? '?'
  const second = parts[1] ? Array.from(parts[1])[0] : ''
  return (first + second).toUpperCase()
}

function Heart({ size = 12, color = '#EC3B79' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
      <path d="M12 21s-7.5-4.6-10-9.3C.3 8.4 2.1 4.5 5.9 4.1c2.2-.2 3.8.9 4.6 2.1.2.3.6.3.8 0 .8-1.2 2.4-2.3 4.6-2.1 3.8.4 5.6 4.3 3.9 7.6C19.5 16.4 12 21 12 21z"/>
    </svg>
  )
}

function Stars({ size = 14 }: { size?: number }) {
  return (
    <span style={{ display: 'inline-flex', gap: 2 }} aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 13 13" fill="#FBBC05">
          <path d="M6.5 1l1.5 3.1L11.5 4.6l-2.5 2.4.6 3.4L6.5 9 3.4 10.4l.6-3.4L1.5 4.6l3.5-.5z"/>
        </svg>
      ))}
    </span>
  )
}

function GoogleG({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

/** Badge con el puntaje real del perfil de Google */
function GoogleBadge({ compact = false }: { compact?: boolean }) {
  return (
    <a
      href={GOOGLE_REVIEWS_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="muro-badge"
      style={{
        display: 'inline-flex', alignItems: 'center', gap: compact ? 10 : 14,
        alignSelf: 'flex-start',
        padding: compact ? '10px 14px' : '12px 18px',
        borderRadius: 16,
        background: 'rgba(255,255,255,0.95)',
        boxShadow: '0 10px 40px rgba(0,0,0,0.25)',
        textDecoration: 'none', color: '#1a0533',
      }}
    >
      <GoogleG size={compact ? 22 : 26} />
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <strong style={{ fontSize: compact ? 20 : 24, fontWeight: 900, lineHeight: 1, letterSpacing: '-0.02em' }}>
            {GOOGLE_RATING.toFixed(1).replace('.', ',')}
          </strong>
          <Stars size={compact ? 13 : 15} />
        </span>
        <span style={{ fontSize: compact ? 11 : 12, fontWeight: 600, color: 'rgba(26,5,51,0.6)' }}>
          {GOOGLE_REVIEW_COUNT} reseñas en Google →
        </span>
      </span>
    </a>
  )
}

function ReviewCard({ r, i, lines }: { r: Review; i: number; lines: number }) {
  const [open, setOpen] = useState(false)
  const accent = ACCENTS[i % ACCENTS.length]
  const long = r.text.length > lines * 42
  return (
    <figure
      className="muro-card"
      onClick={long ? () => setOpen(o => !o) : undefined}
      style={{
        margin: 0,
        breakInside: 'avoid',
        background: 'rgba(255,255,255,0.09)',
        border: '1px solid rgba(255,255,255,0.14)',
        borderRadius: 18,
        padding: '16px 16px 14px',
        display: 'flex', flexDirection: 'column', gap: 10,
        cursor: long ? 'pointer' : 'default',
        position: 'relative',
      }}
    >
      <blockquote style={{
        margin: 0,
        fontSize: 'clamp(13px, 0.95vw, 14.5px)', lineHeight: 1.6,
        color: 'rgba(255,255,255,0.9)',
        overflowWrap: 'anywhere',
        ...(open ? {} : {
          display: '-webkit-box', WebkitLineClamp: lines,
          WebkitBoxOrient: 'vertical' as const, overflow: 'hidden',
        }),
      }}>
        {r.text}
      </blockquote>
      {long && (
        <span style={{ fontSize: 11, fontWeight: 700, color: accent, marginTop: -4 }}>
          {open ? 'Leer menos' : 'Leer más'}
        </span>
      )}
      <figcaption style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{
          width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
          background: accent, color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 800,
        }}>
          {initials(r.name)}
        </span>
        <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>{r.name}</span>
          <span style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>{r.date} · Google</span>
        </span>
        <Heart size={14} color={accent} />
      </figcaption>
    </figure>
  )
}

const COLS = 3

export function ComunidadSlide({ active }: Props) {
  const isMobile = useIsMobile()
  const containerRef = useRef<HTMLDivElement>(null)

  // Reparte las reseñas en columnas (round-robin) para el muro desktop
  const columns = useMemo(() => {
    const cols: { r: Review; i: number }[][] = Array.from({ length: COLS }, () => [])
    REVIEWS.forEach((r, i) => cols[i % COLS].push({ r, i }))
    return cols
  }, [])

  useEffect(() => {
    if (isMobile || !containerRef.current) return
    const tl = gsap.timeline()
    if (active) {
      gsap.set(containerRef.current, { y: 28, opacity: 0 })
      tl.to(containerRef.current, { y: 0, opacity: 1, duration: 0.65, ease: 'expo.out' })
    } else {
      tl.to(containerRef.current, { opacity: 0, duration: 0.22, ease: 'power2.in' })
    }
    return () => { tl.kill() }
  }, [active, isMobile])

  if (isMobile) return <MobileMuro active={active} />

  const playState = active ? 'running' : 'paused'

  return (
    <div className={`absolute inset-0 z-10 pointer-events-none ${active ? 'visible' : 'invisible'}`}>
      <style>{`
        @keyframes muro-up   { from { transform: translateY(0) }    to { transform: translateY(-50%) } }
        @keyframes muro-down { from { transform: translateY(-50%) } to { transform: translateY(0) } }
        .muro-col:hover .muro-track { animation-play-state: paused !important; }
        .muro-card { transition: background .25s, transform .25s, border-color .25s; }
        .muro-card:hover { background: rgba(255,255,255,0.15) !important; border-color: rgba(255,255,255,0.28) !important; transform: translateY(-2px); }
        .muro-badge { transition: transform .25s, box-shadow .25s; }
        .muro-badge:hover { transform: translateY(-2px); box-shadow: 0 16px 50px rgba(0,0,0,0.35) !important; }
        @media (max-width: 1180px) { .muro-col-2 { display: none !important; } }
        @media (prefers-reduced-motion: reduce) { .muro-track { animation: none !important; } }
      `}</style>

      <div
        ref={containerRef}
        style={{
          position: 'absolute', inset: 0,
          display: 'grid',
          gridTemplateColumns: 'minmax(260px, 34%) 1fr',
          gap: 'clamp(20px, 3vw, 48px)',
          padding: 'clamp(76px, 10vh, 110px) clamp(24px, 4vw, 64px) 0',
          pointerEvents: 'auto',
          opacity: 0,
        }}
      >
        {/* ── Izquierda: titular + badge ── */}
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 'clamp(14px, 2.2vh, 24px)', paddingTop: 'clamp(8px, 4vh, 48px)', minHeight: 0 }}>
          <p style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.42em', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', margin: 0 }}>
            Lo que dicen nuestros pacientes
          </p>
          <h2 style={{
            fontSize: 'clamp(2.6rem, 5vw, 5.2rem)', fontWeight: 900, color: '#fff',
            letterSpacing: '-0.04em', lineHeight: 0.88, margin: 0,
            textShadow: '0 4px 40px rgba(0,0,0,0.3)',
          }}>
            EL MURO<br />
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.12em' }}>
              DEL AMOR <Heart size={48} />
            </span>
          </h2>
          <p style={{ fontSize: 'clamp(0.9rem, 1.05vw, 1.05rem)', lineHeight: 1.65, color: 'rgba(255,255,255,0.8)', margin: 0, maxWidth: 380 }}>
            Reseñas reales de Google, tal cual las escribieron.
          </p>
          <GoogleBadge />

          <RodrigoPolaroid />
        </div>

        {/* ── Derecha: el muro ── */}
        <div style={{
          display: 'flex', gap: 14, minHeight: 0, overflow: 'hidden',
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 88%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 88%, transparent 100%)',
        }}>
          {columns.map((col, ci) => (
            <div key={ci} className={`muro-col muro-col-${ci}`} style={{ flex: 1, minWidth: 0 }}>
              <div
                className="muro-track"
                style={{
                  display: 'flex', flexDirection: 'column', gap: 14,
                  animation: `${ci % 2 ? 'muro-down' : 'muro-up'} ${70 + ci * 14}s linear infinite ${playState}`,
                  willChange: 'transform',
                }}
              >
                {/* Duplicado para que el loop sea continuo */}
                {[...col, ...col].map(({ r, i }, k) => (
                  <div key={k} aria-hidden={k >= col.length || undefined}>
                    <ReviewCard r={r} i={i} lines={8} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Mobile ───────────────────────────────────────────────────────────────────
const PAGE = 6

/** Foto real de Rodrigo en formato polaroid con sticker de corazón. */
function RodrigoPolaroid({ compact = false }: { compact?: boolean }) {
  return (
    <figure
      className="muro-polaroid"
      style={{
        margin: compact ? '4px auto 0' : 'auto 0 clamp(88px, 12vh, 120px) clamp(8px, 1.5vw, 24px)',
        alignSelf: compact ? 'center' : 'flex-start',
        width: compact ? 'min(62vw, 240px)' : 'clamp(140px, min(14vw, 24vh), 240px)',
        padding: compact ? '9px 9px 12px' : '10px 10px 14px',
        background: '#fffdf8',
        borderRadius: 6,
        boxShadow: '0 24px 60px rgba(0,0,0,0.4), 0 2px 8px rgba(0,0,0,0.2)',
        position: 'relative',
        flexShrink: 1,
        minHeight: 0,
      }}
    >
      <style>{`
        .muro-polaroid { transform: rotate(-4deg); transition: transform .5s cubic-bezier(.34,1.56,.64,1); }
        .muro-polaroid:hover { transform: rotate(0deg) scale(1.04); }
      `}</style>
      {/* cinta */}
      <span aria-hidden="true" style={{
        position: 'absolute', top: -12, left: '50%', width: 74, height: 22,
        transform: 'translateX(-50%) rotate(3deg)',
        background: 'rgba(250,176,234,0.75)', boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
      }} />
      <img
        src="/rodrigo_muro.webp"
        alt="Od. Rodrigo en el consultorio de Risus Dental"
        loading="lazy"
        decoding="async"
        style={{ display: 'block', width: '100%', aspectRatio: '4 / 5', objectFit: 'cover', objectPosition: '50% 30%', borderRadius: 2 }}
      />
      <figcaption style={{
        marginTop: 10, textAlign: 'center', color: '#3a1d33',
        fontSize: compact ? 13 : 'clamp(12px, 0.95vw, 15px)', fontWeight: 700, letterSpacing: '-0.01em',
        fontStyle: 'italic',
      }}>
        Gracias por elegirme
      </figcaption>
      {/* sticker */}
      <span aria-hidden="true" style={{
        position: 'absolute', right: -16, bottom: 30, transform: 'rotate(14deg)',
        filter: 'drop-shadow(0 6px 14px rgba(236,59,121,0.55))',
      }}>
        <Heart size={compact ? 40 : 46} />
      </span>
    </figure>
  )
}

function MobileMuro({ active }: { active: boolean }) {
  const [shown, setShown] = useState(PAGE)
  const [seen, setSeen] = useState(active)
  useEffect(() => { if (active) setSeen(true) }, [active])

  const remaining = REVIEWS.length - shown

  return (
    <div style={{
      position: 'relative', zIndex: 10,
      padding: '96px 16px 64px',
      display: 'flex', flexDirection: 'column', gap: 18,
      opacity: seen ? 1 : 0,
      transform: seen ? 'none' : 'translateY(20px)',
      transition: 'opacity .6s ease, transform .6s cubic-bezier(.16,1,.3,1)',
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <p style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.38em', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', margin: 0 }}>
          Lo que dicen nuestros pacientes
        </p>
        <h2 style={{ fontSize: 'clamp(2.4rem, 12vw, 3.4rem)', fontWeight: 900, color: '#fff', letterSpacing: '-0.04em', lineHeight: 0.9, margin: 0 }}>
          EL MURO<br />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>DEL AMOR <Heart size={34} /></span>
        </h2>
        <p style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,0.8)', margin: 0 }}>
          Reseñas reales de Google, tal cual las escribieron.
        </p>
        <GoogleBadge compact />
        <RodrigoPolaroid compact />
      </div>

      <div style={{ columns: '2 250px', columnGap: 12 }}>
        {REVIEWS.slice(0, shown).map((r, i) => (
          <div key={r.name + i} style={{ breakInside: 'avoid', marginBottom: 12 }}>
            <ReviewCard r={r} i={i} lines={5} />
          </div>
        ))}
      </div>

      {remaining > 0 ? (
        <button
          onClick={() => setShown(s => Math.min(s + 8, REVIEWS.length))}
          style={{
            alignSelf: 'center',
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '13px 26px', borderRadius: 999,
            background: '#fff', color: '#EC3B79', border: 'none',
            fontSize: 11, fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase',
            boxShadow: '0 8px 30px rgba(0,0,0,0.25)', cursor: 'pointer',
          }}
        >
          <Heart size={13} /> Ver más reseñas ({remaining})
        </button>
      ) : (
        <a
          href={GOOGLE_REVIEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{ alignSelf: 'center', fontSize: 12, fontWeight: 700, color: '#fff', textDecoration: 'underline', textUnderlineOffset: 4 }}
        >
          Ver las {GOOGLE_REVIEW_COUNT} reseñas en Google →
        </a>
      )}
    </div>
  )
}
