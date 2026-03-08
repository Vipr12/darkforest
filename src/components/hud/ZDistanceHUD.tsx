import { useGameStore } from '@/store/gameStore'

/** Right-side HUD: altitude (Y axis = vertical distance from orbit plane). */
export function ZDistanceHUD() {
  const z = useGameStore((s) => s.ship.position[1])

  return (
    <div className="hud-readout z-hud">
      <div className="hud-readout-label">Z</div>
      <div className="hud-readout-value z-value">
        {z >= 0 ? '+' : ''}
        {Math.round(z)}
        <span className="hud-readout-unit">m</span>
      </div>
    </div>
  )
}
