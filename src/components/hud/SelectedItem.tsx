import { useGameStore } from '@/store/gameStore'
import { getCelestialById } from '@/utils/systemData'

export function SelectedItem() {
  const selectedTargetId = useGameStore((s) => s.selectedTargetId)
  const currentCelestialId = useGameStore((s) => s.currentCelestialId)
  const warpState = useGameStore((s) => s.warpState)
  const startWarp = useGameStore((s) => s.startWarp)
  const setSelectedTarget = useGameStore((s) => s.setSelectedTarget)

  if (!selectedTargetId) {
    return (
      <div className="hud-panel selected-panel">
        <div className="hud-panel-title">Selected Item</div>
        <div className="selected-empty">No selection</div>
      </div>
    )
  }

  const celestial = getCelestialById(selectedTargetId)
  const isPlayer = selectedTargetId === 'player'
  const name = celestial?.name ?? (isPlayer ? 'Raven' : selectedTargetId)
  const type = celestial?.type ?? (isPlayer ? 'ship' : 'unknown')
  const canWarp =
    celestial &&
    celestial.id !== currentCelestialId &&
    warpState === 'idle'

  return (
    <div className="hud-panel selected-panel">
      <div className="hud-panel-title">Selected Item</div>
      <div className="selected-name">{name}</div>
      <div className="selected-type">{type}</div>
      {celestial && (
        <div className="selected-actions">
          {canWarp && (
            <button
              type="button"
              className="hud-button warp-button"
              onClick={() => startWarp(celestial.id)}
            >
              Warp To
            </button>
          )}
          <button
            type="button"
            className="hud-button"
            onClick={() => setSelectedTarget(null)}
          >
            Clear
          </button>
        </div>
      )}
    </div>
  )
}
