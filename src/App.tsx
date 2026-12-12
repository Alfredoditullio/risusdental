import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Slider } from './components/Slider'

// Las páginas de proyectos son rutas secundarias: no bloquean el home
const GoSmilePage     = lazy(() => import('./components/pages/GoSmilePage'))
const CandyMeloPage   = lazy(() => import('./components/pages/CandyMeloPage'))

export default function App() {
  return (
    <Suspense fallback={<div style={{ width: '100%', height: '100vh', background: '#000' }} />}>
      <Routes>
        <Route
          path="/"
          element={
            <div className="w-full h-screen overflow-hidden bg-black">
              <Slider />
            </div>
          }
        />
        <Route path="/proyectos/go-smile"    element={<GoSmilePage />} />
        <Route path="/proyectos/candy-melo"  element={<CandyMeloPage />} />
        {/* Odontolatam se sacó del sitio: el link viejo vuelve al home */}
        <Route path="/proyectos/odontolatam" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
