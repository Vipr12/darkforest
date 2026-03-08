import { useGameStore } from '@/store/gameStore'

export function Overview() {
  const gridObjects = useGameStore((s) => s.gridObjects)
  const setSelectedTarget = useGameStore((s) => s.setSelectedTarget)

  return (
    <div className="hud-panel overview-panel">
      <div className="hud-panel-title">Overview</div>
      <div className="overview-header">
        <span className="overview-col name">Name</span>
        <span className="overview-col type">Type</span>
        <span className="overview-col dist">Distance</span>
      </div>
      <ul className="overview-list">
        {gridObjects.map((obj) => (
          <li
            key={obj.id}
            className="overview-row"
            onClick={() => setSelectedTarget(obj.id)}
          >
            <span className="overview-col name">{obj.name}</span>
            <span className="overview-col type">{obj.type}</span>
            <span className="overview-col dist">
              {obj.distance != null ? `${(obj.distance / 1000).toFixed(1)} km` : '-'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
