import { useState, useEffect, useCallback } from 'react'
import { PilotStation } from './components/stations/PilotStation'
import EWConsole from './components/stations/EWConsole'
import { StationSelector, type StationId } from './components/stations/StationSelector'
import { SimulationLoop } from './components/EnemyMovement'
import { WarpDriver } from './components/canvas/WarpDriver'

export default function App() {
  const [station, setStation] = useState<StationId>('pilot')

  const handleKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'F1') { e.preventDefault(); setStation('pilot') }
    if (e.key === 'F2') { e.preventDefault(); setStation('ew') }
  }, [])

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <SimulationLoop />
      <WarpDriver />
      {station === 'pilot' && <PilotStation />}
      {station === 'ew' && <EWConsole />}
      <StationSelector current={station} onSwitch={setStation} />
    </div>
  )
}
