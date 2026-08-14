import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { SITE_URL, ROUTE_SEO } from './src/data/site'

/**
 * staticRoutes — emite un index.html propio por ruta, con sus metadatos y su
 * contenido `<noscript>`.
 *
 * Por qué esto y no un prerender completo: el sitio es WebGL + GSAP + acceso a
 * `window` en casi todos los componentes. Un prerender por SSR (`renderToString`)
 * obligaría a guardar media docena de componentes contra el entorno de Node, y
 * un snapshot con headless browser congelaría estados de animación intermedios
 * dentro del HTML servido. Esto entrega lo que los crawlers realmente necesitan
 * —metadatos correctos por ruta y contenido legible sin JS— sin ese riesgo.
 *
 * Efecto secundario importante: `/proyectos/*` pasa a existir como archivo real
 * en `dist/`, así que un host estático lo sirve directo en vez de tirar 404
 * cuando alguien entra por URL directa o cuando lo visita un crawler.
 */
function staticRoutes(): Plugin {
  return {
    name: 'risus-static-routes',
    apply: 'build',
    closeBundle() {
      const outDir = resolve(__dirname, 'dist')
      const shell = readFileSync(resolve(outDir, 'index.html'), 'utf-8')

      for (const route of Object.values(ROUTE_SEO)) {
        const url = `${SITE_URL}${route.path}`

        let html = shell
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${route.title}</title>`)
          .replace(
            /(<meta\s+name="description"\s+content=")[\s\S]*?(")/,
            `$1${route.description}$2`,
          )
          .replace(
            /(<link rel="canonical" href=")[^"]*(")/,
            `$1${url}$2`,
          )
          .replace(
            /(<meta property="og:url" content=")[^"]*(")/,
            `$1${url}$2`,
          )
          .replace(
            /(<meta property="og:title" content=")[^"]*(")/,
            `$1${route.title}$2`,
          )
          .replace(
            /(<meta property="og:description" content=")[^"]*(")/,
            `$1${route.description}$2`,
          )
          .replace(
            /(<meta name="twitter:title" content=")[^"]*(")/,
            `$1${route.title}$2`,
          )
          .replace(
            /(<meta name="twitter:description" content=")[^"]*(")/,
            `$1${route.description}$2`,
          )
          .replace(
            /<noscript>[\s\S]*?<\/noscript>/,
            `<noscript>${route.noscript}\n    </noscript>`,
          )

        if (route.path === '/') {
          writeFileSync(resolve(outDir, 'index.html'), html, 'utf-8')
        } else {
          // Se emiten las dos formas porque los hosts estáticos resuelven
          // distinto una URL sin extensión: unos buscan `<ruta>/index.html`
          // (Netlify, Cloudflare Pages, nginx con `try_files $uri/`) y otros
          // buscan `<ruta>.html` (Vercel con cleanUrls). Con ambas, la ruta
          // se sirve estática en cualquiera en vez de caer al fallback SPA.
          const dirFile  = resolve(outDir, `.${route.path}`, 'index.html')
          const flatFile = resolve(outDir, `.${route.path}.html`)
          mkdirSync(dirname(dirFile), { recursive: true })
          writeFileSync(dirFile, html, 'utf-8')
          writeFileSync(flatFile, html, 'utf-8')
        }
        this.info?.(`ruta estática: ${route.path}`)
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), staticRoutes()],
  server: {
    port: parseInt(process.env.PORT || '5173'),
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // El helper `__vitePreload` es un módulo virtual compartido entre el
          // entry y los chunks lazy. Sin fijarlo acá, Rollup lo mete en el
          // chunk más grande (`three`) y el entry termina importándolo de ahí
          // → el navegador precarga los 873 KB de three en TODOS los dispositivos.
          if (id.includes('vite/preload-helper')) return 'react'
          if (!id.includes('node_modules')) return
          // Ojo: por path, no por nombre de paquete — la forma de objeto no
          // matchea subrutas como `react-dom/client` y las manda al chunk
          // equivocado (arrastrando `createRoot` dentro de `three`).
          if (/node_modules\/(three|three-stdlib|@react-three)\//.test(id)) return 'three'
          if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) return 'motion'
          if (/node_modules\/gsap\//.test(id)) return 'gsap'
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react'
        },
      },
    },
    // El chunk de three es grande por naturaleza: el warning sólo hace ruido
    chunkSizeWarningLimit: 900,
  },
})
