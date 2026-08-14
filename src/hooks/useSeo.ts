/**
 * useSeo — actualiza title/description/canonical/OG al cambiar de ruta.
 *
 * Es una SPA: sin esto las 4 rutas comparten los metadatos del index.html.
 * El prerender del build captura estos valores en el HTML estático de cada
 * ruta, así que sirve tanto para el usuario como para los crawlers.
 */
import { useEffect } from 'react'
import { SITE_URL, type RouteSeo } from '../data/site'

function setMeta(selector: string, attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}

export function useSeo({ title, description, path }: RouteSeo) {
  useEffect(() => {
    const url = `${SITE_URL}${path}`

    document.title = title

    setMeta('meta[name="description"]',      'name',     'description',     description)
    setMeta('meta[property="og:title"]',     'property', 'og:title',        title)
    setMeta('meta[property="og:description"]','property','og:description',  description)
    setMeta('meta[property="og:url"]',       'property', 'og:url',          url)
    setMeta('meta[name="twitter:title"]',    'name',     'twitter:title',   title)
    setMeta('meta[name="twitter:description"]','name',   'twitter:description', description)

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = url
  }, [title, description, path])
}
