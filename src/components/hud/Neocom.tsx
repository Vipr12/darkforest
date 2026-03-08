import { useState } from 'react'
import { TestMenu } from './TestMenu'

export function Neocom() {
  const [testOpen, setTestOpen] = useState(false)

  return (
    <>
      <div className="neocom">
        <button type="button" className="neocom-btn" title="Character">
          <span className="neocom-icon">👤</span>
        </button>
        <button type="button" className="neocom-btn" title="Inventory">
          <span className="neocom-icon">📦</span>
        </button>
        <button type="button" className="neocom-btn" title="Map">
          <span className="neocom-icon">🗺</span>
        </button>
        <button type="button" className="neocom-btn" title="Market">
          <span className="neocom-icon">📊</span>
        </button>
        <button
          type="button"
          className={`neocom-btn ${testOpen ? 'neocom-active' : ''}`}
          title="Test Controls"
          onClick={() => setTestOpen(!testOpen)}
        >
          <span className="neocom-icon">⚙</span>
        </button>
      </div>
      {testOpen && <TestMenu onClose={() => setTestOpen(false)} />}
    </>
  )
}
