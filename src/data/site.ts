/**
 * Datos del negocio + configuración SEO/GEO.
 *
 * Fuente única de verdad para metadatos, canonical URLs y JSON-LD.
 * Lo que esté acá se replica en index.html y public/sitemap.xml.
 */

/**
 * TODO: reemplazar por el dominio real cuando se contrate.
 * Hay que cambiarlo también en `index.html` (canonical + og:url) y en
 * `public/sitemap.xml` — son los dos lugares que no pueden importar de acá.
 */
export const SITE_URL = 'https://risusdental.com.ar'

export const BUSINESS = {
  name: 'Risus Dental',
  dentist: 'Rodrigo Melo',
  street: 'Paraguay 2475',
  neighborhood: 'Recoleta',
  city: 'Ciudad Autónoma de Buenos Aires',
  region: 'CABA',
  country: 'AR',
  /** Lun–Vie 9–21 hs */
  opens: '09:00',
  closes: '21:00',
  instagram: 'https://www.instagram.com/risusdental/',
  tiktok: 'https://www.tiktok.com/@risusdental',
  /** Teléfono publicado en el perfil de Google */
  telephone: '+54 11 2395-3349',
  /** Link de WhatsApp Business de la bio de Instagram */
  whatsapp: 'https://wa.me/message/3VPWLGCJWYW5O1',
} as const

export interface RouteSeo {
  title: string
  description: string
  path: string
  /**
   * Contenido equivalente en HTML plano para clientes sin JS.
   * Los crawlers de motores generativos (GPTBot, ClaudeBot, PerplexityBot)
   * no ejecutan JavaScript: esto es lo único que ven de la página.
   * Debe reflejar fielmente lo que renderiza React — no es un lugar para
   * meter keywords que no estén en la página real.
   */
  noscript: string
}

export const ROUTE_SEO: Record<string, RouteSeo> = {
  home: {
    path: '/',
    title: 'Risus Dental | Odontología en Recoleta, Buenos Aires',
    description:
      'Consultorio odontológico en Paraguay 2475, Recoleta (CABA). Odontología general, estética dental, ortodoncia y alineadores invisibles para niños, adolescentes y adultos. Atención inclusiva y libre de juicios. Lun a Vie de 9 a 21 hs.',
    noscript: `
      <h1>Risus Dental — Odontología en Recoleta, Buenos Aires</h1>
      <p>Consultorio odontológico de Rodrigo Melo en Paraguay 2475, Recoleta, Ciudad Autónoma de Buenos Aires. Atención de lunes a viernes de 9 a 21 hs.</p>
      <h2>Servicios</h2>
      <ul>
        <li>Odontología general</li>
        <li>Estética dental y diseño de sonrisa</li>
        <li>Ortodoncia y brackets de autoligado</li>
        <li>Alineadores invisibles (Go Smile)</li>
        <li>Blanqueamiento dental</li>
      </ul>
      <p>Atendemos niños, adolescentes y adultos, en un espacio inclusivo y libre de juicios.</p>
      <h2>Proyectos</h2>
      <ul>
        <li><a href="/proyectos/go-smile">Go Smile — alineadores invisibles</a></li>
        <li><a href="/proyectos/candy-melo">Candy Melo — golosinas con criterio odontológico</a></li>
        <li><a href="/proyectos/odontolatam">Odontolatam — comunidad de odontólogos de Latinoamérica</a></li>
      </ul>
      <h2>El muro del amor — reseñas de pacientes</h2>
      <p>5,0 estrellas sobre 238 reseñas en Google.</p>
      <blockquote>“Ojalá todos los profesionales fueran una parte de lo que es Rodri. El amor por lo que hace y la creatividad de su espacio hacen que la visita al dentista sea una experiencia súper agradable desde el momento que cruzas la puerta.” — Victoria A.</blockquote>
      <blockquote>“Toda la atención es espectacular desde el primer mensaje solicitando información. Ani explica todo con claridad y paciencia.” — Carolina T.</blockquote>
      <p>Teléfono: +54 11 2395-3349 · <a href="https://wa.me/message/3VPWLGCJWYW5O1">WhatsApp</a> · <a href="https://www.instagram.com/risusdental/">Instagram</a> · <a href="https://www.tiktok.com/@risusdental">TikTok</a> · <a href="https://maps.google.com/maps?q=Paraguay+2475,+Buenos+Aires,+Argentina">Cómo llegar</a></p>`,
  },
  goSmile: {
    path: '/proyectos/go-smile',
    title: 'Go Smile — Alineadores invisibles | Risus Dental',
    description:
      'Go Smile: tratamiento de ortodoncia con alineadores invisibles removibles, planificado digitalmente. Qué son, cómo funciona el tratamiento y en qué casos se indica.',
    noscript: `
      <h1>Go Smile — Alineadores invisibles</h1>
      <p>Tratamiento de ortodoncia con alineadores invisibles removibles, planificado digitalmente, en Risus Dental (Paraguay 2475, Recoleta, Buenos Aires).</p>
      <h2>El proceso</h2>
      <ol>
        <li>Consulta inicial — evaluación personalizada con Rodrigo para analizar el caso y definir el plan de tratamiento.</li>
        <li>Diseño digital — escaneo de la dentadura y simulación del resultado final antes de empezar.</li>
        <li>Tus alineadores — placas 100% personalizadas que se cambian por etapas, sin visitas constantes.</li>
        <li>Sonrisa perfecta — resultado final del tratamiento.</li>
      </ol>
      <p>La consulta es sin cargo: Rodrigo evalúa si sos candidato y cómo sería tu tratamiento.</p>
      <p><a href="/">Volver a Risus Dental</a></p>`,
  },
  candyMelo: {
    path: '/proyectos/candy-melo',
    title: 'Candy Melo — Golosinas con criterio odontológico | Risus Dental',
    description:
      'Candy Melo: golosinas pensadas para disfrutar de forma consciente, con información real sobre su impacto en la salud bucal y el criterio de un odontólogo detrás de cada recomendación.',
    noscript: `
      <h1>Candy Melo — Golosinas con criterio odontológico</h1>
      <p>Proyecto de Rodrigo Melo (Risus Dental, Recoleta, Buenos Aires): dulce con conciencia, sin dejar de lado la salud bucal.</p>
      <h2>Pilares</h2>
      <ul>
        <li>Dulce sin culpa — productos pensados para disfrutar de forma consciente, con información real sobre su impacto en la salud bucal.</li>
        <li>Respaldo profesional — detrás de cada producto y recomendación está el criterio de un odontólogo especializado.</li>
        <li>Un universo creativo — una marca visual y emocional que refleja la personalidad auténtica de Rodrigo.</li>
        <li>Comunidad con valores — una audiencia que comparte disfrute, autocuidado y una sonrisa que cuenta su historia.</li>
      </ul>
      <p><a href="/">Volver a Risus Dental</a></p>`,
  },
  odontolatam: {
    path: '/proyectos/odontolatam',
    title: 'Odontolatam — Comunidad de odontólogos de Latinoamérica | Risus Dental',
    description:
      'Odontolatam: comunidad latinoamericana de odontólogos. Cursos, webinars, contenido clínico actualizado e intercambio de casos entre colegas de Argentina, Chile, Uruguay, Brasil, Colombia y México, en castellano.',
    noscript: `
      <h1>Odontolatam — Comunidad de odontólogos de Latinoamérica</h1>
      <p>Comunidad latinoamericana pensada por y para odontólogos, que crece con cada colega que se suma. Rodrigo Melo participa como cofundador.</p>
      <h2>Pilares</h2>
      <ul>
        <li>Formación continua — cursos, webinars y contenido clínico actualizado para odontólogos de todos los niveles y especialidades de la región.</li>
        <li>Casos clínicos reales — intercambio de casos entre colegas de toda Latinoamérica.</li>
        <li>Red profesional — odontólogos, especialistas y referentes de Argentina, Chile, Uruguay, Brasil, Colombia, México y más.</li>
        <li>Contenido en español — con enfoque latinoamericano y perspectiva regional de la salud bucal.</li>
      </ul>
      <p><a href="/">Volver a Risus Dental</a></p>`,
  },
}
