import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

const MIN_DISTANCE = 200
const MAX_DISTANCE = 2000
const TARGET = [0, 0, 0] as [number, number, number]

export function OrbitCameraController() {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null)

  useFrame(() => {
    const controls = controlsRef.current
    if (!controls) return
    controls.target.lerp(new THREE.Vector3(...TARGET), 0.02)
  })

  return (
    <OrbitControls
      ref={controlsRef}
      target={TARGET}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      enablePan={false}
      enableZoom={true}
      zoomSpeed={1.2}
      rotateSpeed={0.4}
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.ROTATE,
      }}
      enableDamping
      dampingFactor={0.05}
    />
  )
}
