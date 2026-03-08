import { useState, useEffect, useRef } from 'react'
import { useGameStore } from '@/store/gameStore'
import type { RWRContact } from '@/types/game'
import { startLockTone, stopLockTone, playNewContactTone, playDeceptionTone, setMuted, setVolume } from '@/utils/rwrAudio'

const RWR_SIZE = 240
const CENTER = RWR_SIZE / 2
const OUTER_R = 100
const INNER_R = 30
const LOCK_BOX = 22

function elevArrows(elev: number): string {
  const abs = Math.abs(elev)
  const count = abs > 20 ? 3 : abs > 8 ? 2 : abs > 2 ? 1 : 0
  if (count === 0) return ''
  const arrow = elev > 0 ? '\u25B2' : '\u25BC'
  return arrow.repeat(count)
}

function contactPosition(
  contact: RWRContact,
  shipHeading: number
): { x: number; y: number } {
  const relBearing = ((contact.bearing - shipHeading + 360) % 360)
  const rad = (relBearing - 90) * (Math.PI / 180)
  const str = Math.max(1, Math.min(10, contact.signalStrength))
  const dist = OUTER_R - ((str - 1) / 9) * (OUTER_R - INNER_R)
  return {
    x: CENTER + Math.cos(rad) * dist,
    y: CENTER + Math.sin(rad) * dist,
  }
}

function ContactSymbol({ contact, shipHeading }: { contact: RWRContact; shipHeading: number }) {
  const { x, y } = contactPosition(contact, shipHeading)
  const arrows = elevArrows(contact.relativeElevation)
  const colorClass =
    contact.priority === 'critical' ? 'rwr-critical' :
    contact.priority === 'high' ? 'rwr-high' : 'rwr-low'

  return (
    <g className={`rwr-contact ${colorClass} ${contact.newContact ? 'rwr-new' : ''}`}>
      {contact.sttLock && contact.symbol === 'M' && (
        <polygon
          points={`${x},${y - LOCK_BOX * 0.7} ${x + LOCK_BOX * 0.7},${y} ${x},${y + LOCK_BOX * 0.7} ${x - LOCK_BOX * 0.7},${y}`}
          className="rwr-lock-box"
        />
      )}
      {contact.sttLock && contact.symbol !== 'M' && (
        <rect
          x={x - LOCK_BOX / 2}
          y={y - LOCK_BOX / 2}
          width={LOCK_BOX}
          height={LOCK_BOX}
          className="rwr-lock-box"
        />
      )}
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="rwr-symbol">
        {contact.symbol}
      </text>
      {arrows && (
        <text x={x + 14} y={y} textAnchor="start" dominantBaseline="central" className="rwr-arrows">
          {arrows}
        </text>
      )}
    </g>
  )
}

export function RWRDisplay() {
  const rwrContacts = useGameStore((s) => s.rwrContacts)
  const shipHeading = useGameStore((s) => s.ship.actualHeading)

  const [muted, setMutedState] = useState(false)
  const [volume, setVol] = useState(50)
  const hasLock = rwrContacts.some((c) => c.sttLock)
  const hasDeception = rwrContacts.some((c) => c.symbol === 'U')
  const contactCount = rwrContacts.length
  const prevContactCount = useRef(contactCount)
  const prevDeception = useRef(hasDeception)

  useEffect(() => {
    if (hasDeception && !prevDeception.current) {
      playDeceptionTone()
    } else if (contactCount > prevContactCount.current && !hasDeception) {
      playNewContactTone()
    }
    prevContactCount.current = contactCount
    prevDeception.current = hasDeception
  }, [contactCount, hasDeception])

  useEffect(() => {
    if (hasLock) {
      startLockTone()
    } else {
      stopLockTone()
    }
    return () => stopLockTone()
  }, [hasLock])

  return (
    <div className="rwr-panel">
      <div className="rwr-header">
        <span className="rwr-title">RWR</span>
        <button
          type="button"
          className={`rwr-mute-btn ${muted ? 'muted' : ''}`}
          onClick={() => {
            const next = !muted
            setMutedState(next)
            setMuted(next)
            if (next) stopLockTone()
          }}
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => {
            const v = Number(e.target.value)
            setVol(v)
            setVolume(v / 100)
            if (v === 0 && !muted) { setMutedState(true); setMuted(true) }
            if (v > 0 && muted) { setMutedState(false); setMuted(false) }
          }}
          className="rwr-vol-slider"
          title={`Volume: ${volume}%`}
        />
        <span className="rwr-status">PRI</span>
      </div>
      <svg
        viewBox={`0 0 ${RWR_SIZE} ${RWR_SIZE}`}
        className="rwr-scope"
        width={RWR_SIZE}
        height={RWR_SIZE}
      >
        <circle cx={CENTER} cy={CENTER} r={OUTER_R} className="rwr-ring" />
        <circle cx={CENTER} cy={CENTER} r={(OUTER_R + INNER_R) / 2} className="rwr-ring rwr-ring-mid" />
        <circle cx={CENTER} cy={CENTER} r={INNER_R} className="rwr-ring" />

        <line x1={CENTER} y1={CENTER - OUTER_R - 5} x2={CENTER} y2={CENTER - OUTER_R + 10} className="rwr-tick" />
        <line x1={CENTER + OUTER_R + 5} y1={CENTER} x2={CENTER + OUTER_R - 10} y2={CENTER} className="rwr-tick" />
        <line x1={CENTER} y1={CENTER + OUTER_R + 5} x2={CENTER} y2={CENTER + OUTER_R - 10} className="rwr-tick" />
        <line x1={CENTER - OUTER_R - 5} y1={CENTER} x2={CENTER - OUTER_R + 10} y2={CENTER} className="rwr-tick" />

        <circle cx={CENTER} cy={CENTER} r={3} className="rwr-center-dot" />

        <text x={CENTER} y={CENTER - OUTER_R - 8} textAnchor="middle" className="rwr-cardinal">12</text>
        <text x={CENTER + OUTER_R + 10} y={CENTER + 4} textAnchor="start" className="rwr-cardinal">3</text>
        <text x={CENTER} y={CENTER + OUTER_R + 16} textAnchor="middle" className="rwr-cardinal">6</text>
        <text x={CENTER - OUTER_R - 10} y={CENTER + 4} textAnchor="end" className="rwr-cardinal">9</text>

        {rwrContacts.map((c) => (
          <ContactSymbol key={c.id} contact={c} shipHeading={shipHeading} />
        ))}
      </svg>
    </div>
  )
}
