import { useRef, useEffect } from 'react'
import { useIRSTStore } from '@/store/irstStore'
import { useGameStore } from '@/store/gameStore'

function pad3(n: number): string {
  return String(Math.round(n)).padStart(3, '0')
}

export function IRSTView() {
  const displayRef = useRef<HTMLCanvasElement>(null)
  const canvas = useIRSTStore((s) => s.canvas)
  const heading = useGameStore((s) => s.ship.actualHeading)
  const inclination = useGameStore((s) => s.ship.actualInclination)
  const irstMode = useGameStore((s) => s.ship.irstMode)
  const laserRange = useGameStore((s) => s.ship.laserRange)
  const actualSpeed = useGameStore((s) => s.ship.actualSpeed)
  const irstZoom = useGameStore((s) => s.ship.irstZoom)
  const setShipState = useGameStore((s) => s.setShipState)

  useEffect(() => {
    if (!canvas || !displayRef.current) return
    const display = displayRef.current
    const ctx = display.getContext('2d')
    if (!ctx) return

    let raf = 0
    const draw = () => {
      ctx.drawImage(canvas, 0, 0, display.width, display.height)
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [canvas])

  const zoom = irstZoom.toFixed(1)

  return (
    <div className="irst-panel-wrap">
      <div className="irst-panel">
        <div className="irst-header">
          <span className="irst-label">IRST</span>
          <span className="irst-status">TRK</span>
        </div>
        <div className="irst-viewport">
          <canvas
            ref={displayRef}
            width={320}
            height={240}
            className="irst-canvas"
          />
          <div className="irst-overlay">
            <div className="irst-bracket">
              <div className="bracket-corner tl" />
              <div className="bracket-corner tr" />
              <div className="bracket-corner bl" />
              <div className="bracket-corner br" />
            </div>

            <div className="irst-hud-heading">
              <span className="irst-hdg-value">{pad3(heading)}</span>
            </div>

            <div className="irst-hud-bl">
              <span className="irst-mode">{irstMode}</span>
            </div>

            <div className="irst-hud-br">
              <span className="irst-range-label">LSR</span>
              <span className="irst-range-value">
                {laserRange >= 0 ? `${Math.round(laserRange)}M` : '- - -'}
              </span>
            </div>

            <div className="irst-hud-tl">
              <span className="irst-data">{zoom}X</span>
            </div>

            <div className="irst-hud-tr">
              <span className="irst-data">EL {inclination >= 0 ? '+' : ''}{pad3(Math.abs(inclination))}</span>
            </div>

            <div className="irst-hud-bc">
              <span className="irst-data">GS {Math.round(actualSpeed)}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="irst-zoom-slider">
        <span className="irst-zoom-label">10x</span>
        <input
          type="range"
          min={1}
          max={10}
          step={0.5}
          value={irstZoom}
          onChange={(e) => setShipState({ irstZoom: Number(e.target.value) })}
          className="irst-zoom-input"
        />
        <span className="irst-zoom-label">1x</span>
      </div>
    </div>
  )
}
