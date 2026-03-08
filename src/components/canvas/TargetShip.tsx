import { useRef, useEffect, useMemo } from 'react'
import { useLoader, useFrame } from '@react-three/fiber'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import * as THREE from 'three'
import { useGameStore } from '@/store/gameStore'

export const IRST_LAYER = 1
const SHIELD_SCALE = 1.06

const CONCORD_OBJ = '/models/concord_battleship_Concord-Battleship.obj'

interface TargetShipProps {
  position: [number, number, number]
  heading?: number
  shieldsUp?: boolean
  thrustersOn?: boolean
}

const COOLDOWN_SEC = 20
const BOOSTER_MAX = 4.0
const REACTOR_MAX = 3.0

export function TargetShip({ position, heading = 0, shieldsUp = false, thrustersOn = true }: TargetShipProps) {
  const groupRef = useRef<THREE.Group>(null)
  const shieldGroupRef = useRef<THREE.Group>(null)
  const obj = useLoader(OBJLoader, CONCORD_OBJ)
  const boosterMatRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const reactorMatRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const engineLightsRef = useRef<THREE.PointLight[]>([])
  const thermalLevel = useRef(1)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)

    const thermalTarget = thrustersOn ? 1 : 0
    const rate = thrustersOn ? 1 / 5 : 1 / COOLDOWN_SEC
    thermalLevel.current += (thermalTarget - thermalLevel.current) * rate * dt * 10
    if (thermalLevel.current < 0.001) thermalLevel.current = 0

    const t = thermalLevel.current
    if (boosterMatRef.current) boosterMatRef.current.emissiveIntensity = BOOSTER_MAX * t
    if (reactorMatRef.current) reactorMatRef.current.emissiveIntensity = REACTOR_MAX * t
    engineLightsRef.current.forEach((light) => {
      light.intensity = light.userData.baseIntensity * t
    })

    if (groupRef.current) {
      groupRef.current.position.set(...useGameStore.getState().enemy.position)
    }
  })

  const shieldObj = useMemo(() => {
    if (!obj) return null
    const clone = obj.clone(true)
    const shieldThermal = new THREE.MeshStandardMaterial({
      color: 0x999999,
      metalness: 0.1,
      roughness: 0.4,
      emissive: 0xaaaaaa,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const mesh = child as THREE.Mesh
        if (mesh.geometry) mesh.geometry.computeVertexNormals()
        mesh.material = shieldThermal
        mesh.layers.set(IRST_LAYER)
      }
    })
    return clone
  }, [obj])

  useEffect(() => {
    if (!obj) return

    const hullThermal = new THREE.MeshStandardMaterial({
      color: 0x444444,
      metalness: 0.3,
      roughness: 0.7,
      emissive: 0x888888,
      emissiveIntensity: 0.15,
    })
    const boosterThermal = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.0,
      roughness: 0.2,
      emissive: 0xffffff,
      emissiveIntensity: BOOSTER_MAX,
    })
    boosterMatRef.current = boosterThermal
    const reactorThermal = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.0,
      roughness: 0.3,
      emissive: 0xffffff,
      emissiveIntensity: REACTOR_MAX,
    })
    reactorMatRef.current = reactorThermal

    obj.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const mesh = child as THREE.Mesh
        if (mesh.geometry) mesh.geometry.computeVertexNormals()
        mesh.layers.set(IRST_LAYER)
        const meshName = mesh.name?.toLowerCase() ?? ''
        const parentName = mesh.parent?.name?.toLowerCase() ?? ''
        const nameCheck = meshName + ' ' + parentName
        if (nameCheck.includes('booster')) {
          mesh.material = boosterThermal
        } else if (nameCheck.includes('reactor')) {
          mesh.material = reactorThermal
        } else {
          mesh.material = hullThermal
        }
      }
    })
  }, [obj])

  useEffect(() => {
    if (!groupRef.current) return
    groupRef.current.traverse((child) => {
      child.layers.set(IRST_LAYER)
    })
  }, [obj])

  useEffect(() => {
    if (!shieldGroupRef.current) return
    shieldGroupRef.current.traverse((child) => {
      child.layers.set(IRST_LAYER)
    })
  }, [shieldObj, shieldsUp])

  if (!obj) return null

  const yaw = THREE.MathUtils.degToRad(heading)

  return (
    <group ref={groupRef} position={position} rotation={[0, -yaw, 0]}>
      <primitive object={obj} scale={1} />
      {shieldsUp && shieldObj && (
        <group ref={shieldGroupRef} scale={[SHIELD_SCALE, SHIELD_SCALE, SHIELD_SCALE]}>
          <primitive object={shieldObj} />
          <pointLight
            ref={(light: THREE.PointLight | null) => { if (light) light.layers.set(IRST_LAYER) }}
            position={[0, 0, 0]}
            color={0xffffff}
            intensity={40}
            distance={500}
            decay={2}
          />
        </group>
      )}
      <pointLight
        ref={(light: THREE.PointLight | null) => {
          if (light) {
            light.layers.set(IRST_LAYER)
            light.userData.baseIntensity = 200
            engineLightsRef.current[0] = light
          }
        }}
        position={[0, 0, -350]}
        color={0xffffff}
        intensity={200}
        distance={800}
        decay={1.5}
      />
      <pointLight
        ref={(light: THREE.PointLight | null) => {
          if (light) {
            light.layers.set(IRST_LAYER)
            light.userData.baseIntensity = 120
            engineLightsRef.current[1] = light
          }
        }}
        position={[0, 10, -300]}
        color={0xffffff}
        intensity={120}
        distance={600}
        decay={1.5}
      />
      <pointLight
        ref={(light: THREE.PointLight | null) => {
          if (light) {
            light.layers.set(IRST_LAYER)
            light.userData.baseIntensity = 120
            engineLightsRef.current[2] = light
          }
        }}
        position={[0, -10, -380]}
        color={0xffffff}
        intensity={120}
        distance={600}
        decay={1.5}
      />
    </group>
  )
}
