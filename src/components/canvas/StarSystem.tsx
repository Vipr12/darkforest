import { useMemo } from 'react'
import { Skybox } from './Skybox'
import { Grid } from './Grid'
import { OrbitCameraController } from './OrbitCameraController'
import { CelestialBody } from './CelestialBody'
import { WarpEffect } from './WarpEffect'
import { MovementSystem } from './MovementSystem'
import { IRSTCamera } from './IRSTCamera'
import { useGameStore } from '@/store/gameStore'
import { STAR_SYSTEM, getCelestialById } from '@/utils/systemData'

export function StarSystem() {
  const currentCelestialId = useGameStore((s) => s.currentCelestialId)
  const warpState = useGameStore((s) => s.warpState)
  const currentCelestial = useMemo(
    () => getCelestialById(currentCelestialId),
    [currentCelestialId]
  )

  const distantCelestials = useMemo(() => {
    if (!currentCelestial) return []
    const [cx, cy, cz] = currentCelestial.position
    return STAR_SYSTEM.celestials
      .filter((c) => c.id !== currentCelestialId)
      .map((c) => ({
        ...c,
        position: [
          c.position[0] - cx,
          c.position[1] - cy,
          c.position[2] - cz,
        ] as [number, number, number],
      }))
  }, [currentCelestial, currentCelestialId])

  return (
    <>
      <Skybox />
      <ambientLight intensity={0.08} />
      <directionalLight
        position={[2000, 1000, 2000]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      {distantCelestials.map((c) => (
        <CelestialBody key={c.id} celestial={c} isDistant />
      ))}
      <Grid />
      {warpState === 'warping' && <WarpEffect />}
      <MovementSystem />
      <IRSTCamera />
      <OrbitCameraController />
    </>
  )
}
