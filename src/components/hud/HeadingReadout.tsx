import { useGameStore } from '@/store/gameStore'

function pad3(n: number): string {
  return String(Math.round(n)).padStart(3, '0')
}

export function HeadingReadout() {
  const actualHeading = useGameStore((s) => s.ship.actualHeading)

  return (
    <div className="hud-readout heading-readout">
      <div className="hud-readout-label">HDG</div>
      <div className="hud-readout-value heading-value">
        {pad3(actualHeading)}
      </div>
    </div>
  )
}
