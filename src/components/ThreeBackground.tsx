/**
 * ThreeBackground — el canvas WebGL de fondo (esculturas 3D).
 *
 * Vive en su propio módulo para que `React.lazy` lo separe en un chunk aparte:
 * three + @react-three/fiber + drei son ~700 KB que el layout mobile nunca usa
 * y, sin esto, igual descarga, parsea y ejecuta.
 */
import { Canvas } from '@react-three/fiber'
import { Scene } from './Scene'
import type { MousePosition } from '../hooks/useMouse'

interface Props {
  currentSlide: number
  direction: 1 | -1
  mouse: MousePosition
}

export default function ThreeBackground({ currentSlide, direction, mouse }: Props) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      dpr={1}
      gl={{ antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'default' }}
      style={{ background: 'transparent' }}
      onCreated={({ gl }) => { gl.setClearColor(0x000000, 0) }}
    >
      <Scene currentSlide={currentSlide} direction={direction} mouse={mouse} />
    </Canvas>
  )
}
