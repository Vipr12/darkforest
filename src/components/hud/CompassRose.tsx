import { useMemo } from 'react'
import { useGameStore } from '@/store/gameStore'

/** F-16 style compass rose: horizontal tape with 0–360, actual heading centered */
export function CompassRose() {
  const actualHeading = useGameStore((s) => s.ship.actualHeading)

  const ticks = useMemo(() => {
    const out: { deg: number; major: boolean }[] = []
    for (let d = 0; d < 360; d += 5) out.push({ deg: d, major: d % 30 === 0 })
    return out
  }, [])

  return (
    <div className="compass-rose">
      <div className="compass-tape-wrap">
        <div
          className="compass-tape"
          style={{ transform: `translateX(${25 - (actualHeading / 360) * 100}%)` }}
        >
          {ticks.map(({ deg, major }) => (
            <div
              key={deg}
              className={`compass-tick ${major ? 'major' : ''}`}
              style={{ left: `${(deg / 360) * 100}%` }}
            >
              {major ? <span className="compass-tick-label">{deg}</span> : null}
            </div>
          ))}
        </div>
      </div>
      <div className="compass-center-marker" />
      <div className="compass-heading-value">{Math.round(actualHeading)}°</div>
    </div>
  )
}
