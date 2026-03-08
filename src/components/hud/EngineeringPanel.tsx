import { useGameStore } from '@/store/gameStore'

export function EngineeringPanel() {
  const thermal = useGameStore((s) => s.ship.thermalSignature)
  const radio = useGameStore((s) => s.ship.radioSignature)
  const actualSpeed = useGameStore((s) => s.ship.actualSpeed)
  const mwdActive = useGameStore((s) => s.ship.mwdActive)

  const thermalLevel =
    actualSpeed > 100 || mwdActive ? 'high' : actualSpeed > 30 ? 'med' : 'low'
  const dynamicThermal = thermal + actualSpeed * 0.8 + (mwdActive ? 120 : 0)

  return (
    <div className="hud-panel engineering-panel">
      <div className="hud-panel-title">Engineering</div>
      <div className="eng-readings">
        <div className="eng-row">
          <span className="eng-label">Thermal Sig</span>
          <span className={`eng-value thermal-${thermalLevel}`}>
            {Math.round(dynamicThermal)} K
          </span>
        </div>
        <div className="eng-bar-track">
          <div
            className={`eng-bar-fill thermal-${thermalLevel}`}
            style={{ width: `${Math.min(100, (dynamicThermal / 600) * 100)}%` }}
          />
        </div>
        <div className="eng-row">
          <span className="eng-label">Radio Sig</span>
          <span className="eng-value">
            {radio.toFixed(1)} dB
          </span>
        </div>
        <div className="eng-bar-track">
          <div
            className="eng-bar-fill radio"
            style={{ width: `${Math.min(100, ((radio + 80) / 80) * 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}
