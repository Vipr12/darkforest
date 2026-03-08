import { useState, useEffect, useRef, type KeyboardEvent } from 'react'
import { useGameStore } from '@/store/gameStore'

const MAX_SUBWARP_MPS = 215
const MWD_SPEED_MPS = 1200

function Bar({
  value,
  max,
  color,
  label,
}: {
  value: number
  max: number
  color: string
  label: string
}) {
  const pct = max > 0 ? (value / max) * 100 : 0
  return (
    <div className="ship-bar-row">
      <span className="ship-bar-label">{label}</span>
      <div className="ship-bar-track">
        <div
          className="ship-bar-fill"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="ship-bar-value">
        {value.toLocaleString()} / {max.toLocaleString()}
      </span>
    </div>
  )
}

export function ShipStatus() {
  const ship = useGameStore((s) => s.ship)
  const setMwdActive = useGameStore((s) => s.setMwdActive)
  const setTargetSpeed = useGameStore((s) => s.setTargetSpeed)
  const setBearing = useGameStore((s) => s.setBearing)
  const setInclination = useGameStore((s) => s.setInclination)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const [bearingDraft, setBearingDraft] = useState(String(Math.round(ship.bearing)))
  const [inclDraft, setInclDraft] = useState(String(Math.round(ship.inclination)))

  const currentSpeedMps = ship.mwdActive ? MWD_SPEED_MPS : ship.targetSpeed

  const commitBearing = () => {
    const val = Number(bearingDraft)
    if (!isNaN(val)) setBearing(val)
    setBearingDraft(String(Math.round(useGameStore.getState().ship.bearing)))
  }

  const commitInclination = () => {
    const val = Number(inclDraft)
    if (!isNaN(val)) setInclination(val)
    setInclDraft(String(Math.round(useGameStore.getState().ship.inclination)))
  }

  const onBearingKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { commitBearing(); e.currentTarget.blur() }
  }

  const onInclKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { commitInclination(); e.currentTarget.blur() }
  }

  useEffect(() => {
    if (!ship.mwdActive) return
    intervalRef.current = setInterval(() => {
      const state = useGameStore.getState()
      const next = state.ship.mwdRemaining - 1
      state.setMwdRemaining(next)
      if (next <= 0) state.setMwdActive(false)
    }, 1000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [ship.mwdActive])

  const capPct = ship.capacitorMax > 0 ? (ship.capacitor / ship.capacitorMax) * 100 : 0

  return (
    <div className="hud-panel ship-status-panel">
      <div className="hud-panel-title">Ship Status</div>
      <div className="pilot-controls">
        <div className="speed-block">
          <label className="pilot-label">
            Speed <span className="pilot-unit">m/s</span>
          </label>
          <div className="speed-row">
            <input
              type="range"
              min={0}
              max={MAX_SUBWARP_MPS}
              value={ship.targetSpeed}
              onChange={(e) => setTargetSpeed(Number(e.target.value))}
              className="speed-slider"
              disabled={ship.mwdActive}
            />
            <span className="speed-value">{Math.round(currentSpeedMps)}</span>
          </div>
          <button
            type="button"
            className={`mwd-button ${ship.mwdActive ? 'active' : ''}`}
            onClick={() => !ship.mwdActive && setMwdActive(true)}
            disabled={ship.mwdActive}
          >
            {ship.mwdActive
              ? `MWD ${ship.mwdRemaining}s`
              : `Microwarp (${MWD_SPEED_MPS} m/s)`}
          </button>
        </div>
        <div className="heading-block">
          <label className="pilot-label">Bearing °</label>
          <input
            type="number"
            min={0}
            max={360}
            value={bearingDraft}
            onChange={(e) => setBearingDraft(e.target.value)}
            onKeyDown={onBearingKey}
            onBlur={commitBearing}
            className="pilot-input"
          />
          <label className="pilot-label">Inclination °</label>
          <input
            type="number"
            min={-90}
            max={90}
            value={inclDraft}
            onChange={(e) => setInclDraft(e.target.value)}
            onKeyDown={onInclKey}
            onBlur={commitInclination}
            className="pilot-input"
          />
        </div>
      </div>
      <div className="capacitor-wrap">
        <div className="capacitor-label">Capacitor</div>
        <div className="capacitor-ring">
          <svg viewBox="0 0 100 100" className="capacitor-svg">
            <circle
              className="capacitor-bg"
              cx="50"
              cy="50"
              r="42"
              fill="none"
              strokeWidth="8"
            />
            <circle
              className="capacitor-fill"
              cx="50"
              cy="50"
              r="42"
              fill="none"
              strokeWidth="8"
              strokeDasharray={`${capPct * 2.64} 264`}
            />
          </svg>
        </div>
        <div className="capacitor-pct">{Math.round(capPct)}%</div>
      </div>
      <div className="ship-bars">
        <Bar
          value={ship.shield}
          max={ship.shieldMax}
          color="#00aaff"
          label="Shield"
        />
        <Bar value={ship.armor} max={ship.armorMax} color="#ffaa00" label="Armor" />
        <Bar value={ship.hull} max={ship.hullMax} color="#cc4400" label="Hull" />
      </div>
    </div>
  )
}
