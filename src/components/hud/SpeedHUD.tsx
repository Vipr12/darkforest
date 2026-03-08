import { useGameStore } from '@/store/gameStore'

/** Left-side HUD: actual speed (m/s). Bottom panel is desired speed. */
export function SpeedHUD() {
  const actualSpeed = useGameStore((s) => s.ship.actualSpeed)
  const mwdActive = useGameStore((s) => s.ship.mwdActive)

  return (
    <div className="hud-readout speed-hud">
      <div className="hud-readout-label">SPD</div>
      <div className="hud-readout-value speed-value">
        {Math.round(actualSpeed)}
        <span className="hud-readout-unit">m/s</span>
      </div>
      {mwdActive && <div className="hud-readout-sub">MWD</div>}
    </div>
  )
}
