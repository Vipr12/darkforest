import { useEffect } from 'react'
import { useGameStore } from '@/store/gameStore'
import type { EnemyRadarMode } from '@/store/gameStore'
import { startMissileAlarm, stopMissileAlarm } from '@/utils/rwrAudio'

const RADAR_MODES: { value: EnemyRadarMode; label: string }[] = [
  { value: 'off', label: 'OFF' },
  { value: 'scan', label: 'SCAN' },
  { value: 'stt', label: 'STT' },
  { value: 'deception', label: 'DECEPTION' },
]

export function TestMenu({ onClose }: { onClose: () => void }) {
  const enemy = useGameStore((s) => s.enemy)
  const setEnemyState = useGameStore((s) => s.setEnemyState)
  const setRwrContacts = useGameStore((s) => s.setRwrContacts)

  useEffect(() => {
    if (enemy.missileLaunched) {
      startMissileAlarm()
    } else {
      stopMissileAlarm()
    }
    return () => stopMissileAlarm()
  }, [enemy.missileLaunched])

  const updateRadarMode = (mode: EnemyRadarMode) => {
    setEnemyState({ radarMode: mode })
    if (mode === 'off') {
      setRwrContacts([])
    } else if (mode === 'scan') {
      setRwrContacts([
        { id: 'concord', symbol: '2', bearing: 0, relativeElevation: 0, priority: 'critical', newContact: false, signalStrength: 6, sttLock: false },
      ])
    } else if (mode === 'stt') {
      setRwrContacts([
        { id: 'concord', symbol: '2', bearing: 0, relativeElevation: 0, priority: 'critical', newContact: true, signalStrength: 6, sttLock: true },
      ])
    } else if (mode === 'deception') {
      setRwrContacts([
        { id: 'concord', symbol: 'U', bearing: 0, relativeElevation: 0, priority: 'high', newContact: false, signalStrength: 5, sttLock: false },
        { id: 'ghost1', symbol: 'U', bearing: 30, relativeElevation: 10, priority: 'high', newContact: true, signalStrength: 4, sttLock: false },
        { id: 'ghost2', symbol: 'U', bearing: 340, relativeElevation: -5, priority: 'high', newContact: true, signalStrength: 4, sttLock: false },
      ])
    }
  }

  return (
    <div className="hud-panel test-menu">
      <div className="hud-panel-title">
        Test Controls
        <button type="button" className="test-close" onClick={onClose}>X</button>
      </div>
      <div className="test-section">
        <div className="test-section-title">Enemy Ship</div>

        <div className="test-row">
          <button
            type="button"
            className="test-reset-btn"
            onClick={() => {
              setEnemyState({
                thrustersOn: true,
                shieldsUp: true,
                speed: 0,
                heading: 90,
                radarMode: 'scan',
                position: [0, 0, 20000],
              })
              setRwrContacts([
                { id: 'concord', symbol: '2', bearing: 0, relativeElevation: 0, priority: 'critical', newContact: false, signalStrength: 6, sttLock: false },
              ])
            }}
          >
            Reset Enemy
          </button>
        </div>

        <div className="test-row">
          <span className="test-label">Thrusters</span>
          <button
            type="button"
            className={`test-toggle ${enemy.thrustersOn ? 'on' : ''}`}
            onClick={() => setEnemyState({ thrustersOn: !enemy.thrustersOn })}
          >
            {enemy.thrustersOn ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="test-row">
          <span className="test-label">Shields</span>
          <button
            type="button"
            className={`test-toggle ${enemy.shieldsUp ? 'on' : ''}`}
            onClick={() => setEnemyState({ shieldsUp: !enemy.shieldsUp })}
          >
            {enemy.shieldsUp ? 'UP' : 'DOWN'}
          </button>
        </div>

        <div className="test-row">
          <span className="test-label">Speed</span>
          <input
            type="range"
            min={0}
            max={215}
            value={enemy.speed}
            onChange={(e) => setEnemyState({ speed: Number(e.target.value) })}
            className="test-slider"
          />
          <span className="test-value">{enemy.speed} m/s</span>
        </div>

        <div className="test-row">
          <span className="test-label">Heading</span>
          <input
            type="number"
            min={0}
            max={360}
            value={enemy.heading}
            onChange={(e) => setEnemyState({ heading: Number(e.target.value) })}
            className="pilot-input"
          />
        </div>

        <div className="test-row-col">
          <span className="test-label">Radar Mode</span>
          <div className="test-btn-group">
            {RADAR_MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                className={`test-mode-btn ${enemy.radarMode === m.value ? 'active' : ''}`}
                onClick={() => updateRadarMode(m.value)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="test-row">
          <span className="test-label">Missile</span>
          <button
            type="button"
            className={`test-toggle missile-btn ${enemy.missileLaunched ? 'on' : ''}`}
            onClick={() => {
              const launching = !enemy.missileLaunched
              setEnemyState({ missileLaunched: launching })
              if (launching) {
                setRwrContacts([
                  { id: 'concord', symbol: '2', bearing: 0, relativeElevation: 0, priority: 'critical', newContact: false, signalStrength: 6, sttLock: true },
                  { id: 'missile', symbol: 'M', bearing: 0, relativeElevation: 0, priority: 'critical', newContact: true, signalStrength: 9, sttLock: true },
                ])
              } else {
                setRwrContacts([
                  { id: 'concord', symbol: '2', bearing: 0, relativeElevation: 0, priority: 'critical', newContact: false, signalStrength: 6, sttLock: false },
                ])
                setEnemyState({ radarMode: 'scan' })
              }
            }}
          >
            {enemy.missileLaunched ? 'MISSILE INBOUND' : 'LAUNCH'}
          </button>
        </div>
      </div>
    </div>
  )
}
