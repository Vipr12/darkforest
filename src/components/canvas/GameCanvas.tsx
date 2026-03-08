import { Canvas, useThree } from '@react-three/fiber'
import { StarSystem } from './StarSystem'

function MainCameraSetup() {
  const { camera } = useThree()
  camera.layers.set(0)
  return null
}

export function GameCanvas() {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        gl={{ antialias: true, alpha: false }}
        camera={{ position: [0, 0, 500], fov: 60, near: 1, far: 100000 }}
      >
        <MainCameraSetup />
        <StarSystem />
      </Canvas>
    </div>
  )
}
