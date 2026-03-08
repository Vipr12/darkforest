import { useMemo } from 'react'
import { PlayerShip } from './PlayerShip'
import { TargetShip } from './TargetShip'
import { EnemyExhaustParticles } from './ExhaustParticles'
import { CelestialBody } from './CelestialBody'
import { useGameStore } from '@/store/gameStore'
import { getCelestialById } from '@/utils/systemData'

const LOCAL_CELESTIAL_OFFSET: [number, number, number] = [0, 0, -2500]

export function Grid() {
  const currentCelestialId = useGameStore((s) => s.currentCelestialId)
  const enemy = useGameStore((s) => s.enemy)
  const celestial = useMemo(
    () => getCelestialById(currentCelestialId),
    [currentCelestialId]
  )

  if (!celestial) return null

  return (
    <group position={[0, 0, 0]}>
      <PlayerShip />
      <TargetShip
        position={enemy.position}
        heading={enemy.heading}
        shieldsUp={enemy.shieldsUp}
        thrustersOn={enemy.thrustersOn}
      />
      <EnemyExhaustParticles />
      <group position={LOCAL_CELESTIAL_OFFSET}>
        <CelestialBody celestial={celestial} isDistant={false} />
      </group>
    </group>
  )
}
