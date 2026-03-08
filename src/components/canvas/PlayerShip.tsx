import { useRef, useEffect, useMemo } from 'react'
import { useLoader, useFrame } from '@react-three/fiber'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import * as THREE from 'three'
import { useGameStore } from '@/store/gameStore'

const RAVEN_OBJ = '/models/caldari_battleship_Raven.obj'
const SHIELD_SCALE = 1.06

export function PlayerShip() {
  const groupRef = useRef<THREE.Group>(null)
  const shieldRef = useRef<THREE.Group>(null)
  const obj = useLoader(OBJLoader, RAVEN_OBJ)

  const shieldMatRef = useRef<THREE.MeshStandardMaterial | null>(null)

  const shieldObj = useMemo(() => {
    if (!obj) return null
    const clone = obj.clone(true)
    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0x44aaff,
      emissive: 0x2288ff,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.15,
      wireframe: true,
      side: THREE.FrontSide,
      depthWrite: false,
      metalness: 0.2,
      roughness: 0.8,
    })
    shieldMatRef.current = shieldMat
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const mesh = child as THREE.Mesh
        if (mesh.geometry) mesh.geometry.computeVertexNormals()
        mesh.material = shieldMat
      }
    })
    return clone
  }, [obj])

  useFrame((state) => {
    if (!groupRef.current) return
    const ship = useGameStore.getState().ship
    const yaw = THREE.MathUtils.degToRad(ship.actualHeading)
    const pitch = THREE.MathUtils.degToRad(ship.actualInclination)
    const roll = THREE.MathUtils.degToRad(ship.rollAngle)
    groupRef.current.rotation.set(-pitch, -yaw, roll, 'YXZ')

    if (shieldMatRef.current) {
      const t = state.clock.elapsedTime
      const pulse = 0.4 + Math.sin(t * 1.5) * 0.25
      shieldMatRef.current.emissiveIntensity = pulse
      shieldMatRef.current.opacity = 0.1 + Math.sin(t * 2.3) * 0.04
    }
  })

  useEffect(() => {
    if (!obj) return
    const hullMaterial = new THREE.MeshStandardMaterial({
      color: 0x22aa22,
      metalness: 0.7,
      roughness: 0.4,
      emissive: 0x114411,
      emissiveIntensity: 0.35,
    })
    const exhaustMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1a2e,
      metalness: 0.5,
      roughness: 0.5,
      emissive: 0xff6600,
      emissiveIntensity: 0.4,
    })

    function isInExhaustGroup(mesh: THREE.Object3D): boolean {
      let p: THREE.Object3D | null = mesh.parent
      while (p) {
        if (p.name?.toLowerCase().includes('exhaust')) return true
        p = p.parent
      }
      return false
    }

    obj.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const mesh = child as THREE.Mesh
        if (mesh.geometry) mesh.geometry.computeVertexNormals()
        mesh.castShadow = true
        mesh.receiveShadow = true
        mesh.material = isInExhaustGroup(child) ? exhaustMaterial : hullMaterial
      }
    })
  }, [obj])

  if (!obj) return null

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <primitive object={obj} scale={1} />
      {shieldObj && (
        <group ref={shieldRef} scale={[SHIELD_SCALE, SHIELD_SCALE, SHIELD_SCALE]} renderOrder={1}>
          <primitive object={shieldObj} />
          <pointLight color={0x44aaff} intensity={8} distance={600} decay={2} />
        </group>
      )}
      <pointLight position={[0, 0, -200]} color={0xff6600} intensity={30} distance={400} />
      <pointLight position={[0, 0, -210]} color={0x4488ff} intensity={15} distance={300} />
    </group>
  )
}
