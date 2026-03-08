import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '@/store/gameStore'

const PARTICLE_COUNT = 200
const PARTICLE_LIFE = 3.0
const EXHAUST_SPEED = 120
const SPREAD = 20

export function EnemyExhaustParticles() {
  const pointsRef = useRef<THREE.Points>(null)

  const data = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3)
    const vel = new Float32Array(PARTICLE_COUNT * 3)
    const life = new Float32Array(PARTICLE_COUNT)
    const age = new Float32Array(PARTICLE_COUNT)
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pos[i * 3 + 1] = -99999
      age[i] = 999
      life[i] = PARTICLE_LIFE
    }
    return { pos, vel, life, age }
  }, [])

  const idx = useRef(0)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    const pts = pointsRef.current
    if (!pts) return

    const enemy = useGameStore.getState().enemy
    const spd = enemy.speed
    const active = enemy.thrustersOn && spd > 0

    const hRad = THREE.MathUtils.degToRad(enemy.heading)
    const fwdX = -Math.sin(hRad)
    const fwdZ = -Math.cos(hRad)
    const exhaustX = enemy.position[0] - fwdX * 350
    const exhaustY = enemy.position[1]
    const exhaustZ = enemy.position[2] - fwdZ * 350

    const intensity = active ? Math.min(1, spd / 50) : 0
    const spawnRate = intensity * 60

    const { pos, vel, life, age } = data
    let toSpawn = spawnRate * dt
    while (toSpawn > 0) {
      const i = idx.current % PARTICLE_COUNT
      idx.current++
      pos[i * 3] = exhaustX + (Math.random() - 0.5) * SPREAD
      pos[i * 3 + 1] = exhaustY + (Math.random() - 0.5) * SPREAD
      pos[i * 3 + 2] = exhaustZ + (Math.random() - 0.5) * SPREAD
      const eSpeed = EXHAUST_SPEED + Math.random() * 50
      vel[i * 3] = -fwdX * eSpeed + (Math.random() - 0.5) * 15
      vel[i * 3 + 1] = (Math.random() - 0.5) * 15
      vel[i * 3 + 2] = -fwdZ * eSpeed + (Math.random() - 0.5) * 15
      life[i] = PARTICLE_LIFE * (0.5 + Math.random() * 0.5)
      age[i] = 0
      toSpawn -= 1
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      age[i]! += dt
      if ((age[i] ?? 0) >= (life[i] ?? 0)) {
        pos[i * 3 + 1] = -99999
        continue
      }
      vel[i * 3] = (vel[i * 3] ?? 0) * 0.97
      vel[i * 3 + 1] = (vel[i * 3 + 1] ?? 0) * 0.97
      vel[i * 3 + 2] = (vel[i * 3 + 2] ?? 0) * 0.97
      pos[i * 3] = (pos[i * 3] ?? 0) + (vel[i * 3] ?? 0) * dt
      pos[i * 3 + 1] = (pos[i * 3 + 1] ?? 0) + (vel[i * 3 + 1] ?? 0) * dt
      pos[i * 3 + 2] = (pos[i * 3 + 2] ?? 0) + (vel[i * 3 + 2] ?? 0) * dt
    }

    const posAttr = pts.geometry.getAttribute('position') as THREE.BufferAttribute
    posAttr.set(pos)
    posAttr.needsUpdate = true
  })

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={data.pos}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={60}
        color={0xffffff}
        transparent
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}
