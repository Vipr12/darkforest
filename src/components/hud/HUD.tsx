import { Overview } from './Overview'
import { ShipStatus } from './ShipStatus'
import { Neocom } from './Neocom'
import { HeadingReadout } from './HeadingReadout'
import { SpeedHUD } from './SpeedHUD'
import { ZDistanceHUD } from './ZDistanceHUD'
import { IRSTView } from './IRSTView'
import { EngineeringPanel } from './EngineeringPanel'
import { RWRDisplay } from './RWRDisplay'

export function HUD() {
  return (
    <div className="hud-container">
      <div className="hud-top-center">
        <HeadingReadout />
      </div>
      <div className="hud-top-left">
        <IRSTView />
      </div>
      <div className="hud-left-eng">
        <EngineeringPanel />
      </div>
      <div className="hud-pilot-left">
        <SpeedHUD />
      </div>
      <div className="hud-pilot-right">
        <ZDistanceHUD />
      </div>
      <Neocom />
      <div className="hud-right">
        <Overview />
      </div>
      <div className="hud-bottom">
        <ShipStatus />
      </div>
      <div className="hud-bottom-right">
        <RWRDisplay />
      </div>
    </div>
  )
}
