import { useEffect, useRef } from 'react'
import { useGameStore } from '@/store/gameStore'

const ACCELERATION = 3
const DECELERATION = 4
const MWD_SPEED = 1200
const MAX_TURN_RATE = 4
const TURN_ACCEL = 1.2
const REACTION_DELAY = 2.0
const MAX_PITCH_RATE = 3
const PITCH_ACCEL = 0.8
const MAX_ROLL_DEG = 25
const ROLL_SMOOTH = 3

function clamp(x: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, x))
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function shortestAngleDelta(current: number, target: number): number {
  return ((target - current + 540) % 360) - 180
}

export function SimulationLoop() {
  const prevTime = useRef(performance.now())
  const turnRateRef = useRef(0)
  const pitchRateRef = useRef(0)
  const rollRef = useRef(0)
  const bearingCommandTimeRef = useRef<number | null>(null)
  const inclCommandTimeRef = useRef<number | null>(null)
  const prevBearingRef = useRef(0)
  const prevInclRef = useRef(0)
  const elapsedRef = useRef(0)

  useEffect(() => {
    let raf: number
    const tick = () => {
      const now = performance.now()
      const dt = Math.min((now - prevTime.current) / 1000, 0.1)
      prevTime.current = now
      elapsedRef.current += dt
      const simTime = elapsedRef.current
      const state = useGameStore.getState()

      // --- Player ship movement ---
      const ship = state.ship

      if (ship.bearing !== prevBearingRef.current) {
        bearingCommandTimeRef.current = simTime
        prevBearingRef.current = ship.bearing
      }
      if (ship.inclination !== prevInclRef.current) {
        inclCommandTimeRef.current = simTime
        prevInclRef.current = ship.inclination
      }

      const desiredSpeed = ship.mwdActive ? MWD_SPEED : ship.targetSpeed
      let newSpeed = ship.actualSpeed
      if (newSpeed < desiredSpeed) {
        newSpeed = Math.min(desiredSpeed, newSpeed + ACCELERATION * dt)
      } else if (newSpeed > desiredSpeed) {
        newSpeed = Math.max(desiredSpeed, newSpeed - DECELERATION * dt)
      }

      let newHeading = ship.actualHeading
      const headingDelta = shortestAngleDelta(newHeading, ship.bearing)
      const bearingReady =
        bearingCommandTimeRef.current === null ||
        simTime - bearingCommandTimeRef.current >= REACTION_DELAY

      if (Math.abs(headingDelta) > 0.05 && bearingReady) {
        const sign = headingDelta > 0 ? 1 : -1
        turnRateRef.current = clamp(
          turnRateRef.current + sign * TURN_ACCEL * dt,
          -MAX_TURN_RATE,
          MAX_TURN_RATE
        )
        if (Math.abs(headingDelta) < Math.abs(turnRateRef.current * dt * 3)) {
          turnRateRef.current *= 0.9
        }
        newHeading = ((newHeading + turnRateRef.current * dt) % 360 + 360) % 360
      } else if (Math.abs(headingDelta) <= 0.05) {
        newHeading = ship.bearing
        turnRateRef.current *= 0.8
      }

      let newIncl = ship.actualInclination
      const inclDelta = ship.inclination - newIncl
      const inclReady =
        inclCommandTimeRef.current === null ||
        simTime - inclCommandTimeRef.current >= REACTION_DELAY

      if (Math.abs(inclDelta) > 0.05 && inclReady) {
        const sign = inclDelta > 0 ? 1 : -1
        pitchRateRef.current = clamp(
          pitchRateRef.current + sign * PITCH_ACCEL * dt,
          -MAX_PITCH_RATE,
          MAX_PITCH_RATE
        )
        if (Math.abs(inclDelta) < Math.abs(pitchRateRef.current * dt * 3)) {
          pitchRateRef.current *= 0.9
        }
        newIncl = clamp(newIncl + pitchRateRef.current * dt, -90, 90)
      } else if (Math.abs(inclDelta) <= 0.05) {
        newIncl = ship.inclination
        pitchRateRef.current *= 0.8
      }

      const headingRad = newHeading * Math.PI / 180
      const inclRad = newIncl * Math.PI / 180
      const pdx = Math.sin(headingRad) * Math.cos(inclRad) * newSpeed * dt
      const pdy = Math.sin(inclRad) * newSpeed * dt
      const pdz = Math.cos(headingRad) * Math.cos(inclRad) * newSpeed * dt

      const newPos: [number, number, number] = [
        ship.position[0] + pdx,
        ship.position[1] + pdy,
        ship.position[2] + pdz,
      ]

      const remainingHeading = Math.abs(shortestAngleDelta(newHeading, ship.bearing))
      const rollFade = remainingHeading < 15 ? remainingHeading / 15 : 1
      const targetRoll = (turnRateRef.current / MAX_TURN_RATE) * MAX_ROLL_DEG * rollFade
      rollRef.current = lerp(rollRef.current, targetRoll, ROLL_SMOOTH * dt)

      state.setActualSpeed(newSpeed)
      state.setActualHeading(newHeading)
      state.setActualInclination(newIncl)
      state.setShipState({ position: newPos, rollAngle: rollRef.current })

      // MWD timer
      if (ship.mwdActive && ship.mwdRemaining > 0) {
        const remaining = ship.mwdRemaining - dt
        if (remaining <= 0) {
          state.setMwdRemaining(0)
          state.setMwdActive(false)
        } else {
          state.setMwdRemaining(remaining)
        }
      }

      // --- Enemy movement ---
      const enemy = state.enemy
      if (enemy.speed > 0) {
        const hRad = (enemy.heading * Math.PI) / 180
        const edx = -Math.sin(hRad) * enemy.speed * dt
        const edz = -Math.cos(hRad) * enemy.speed * dt
        const enemyPos: [number, number, number] = [
          enemy.position[0] + edx,
          enemy.position[1],
          enemy.position[2] + edz,
        ]
        state.setEnemyState({ position: enemyPos })
      }

      // --- Dynamic RWR bearing update ---
      const rwrContacts = state.rwrContacts
      if (rwrContacts.length > 0) {
        const rdx = -(enemy.position[0] - newPos[0])
        const rdz = enemy.position[2] - newPos[2]
        const enemyBearing = ((Math.atan2(rdx, rdz) * 180 / Math.PI) + 360) % 360
        const updated = rwrContacts.map(c =>
          c.id === 'concord' || c.id === 'missile'
            ? { ...c, bearing: enemyBearing }
            : c
        )
        const changed = rwrContacts.some((c, i) =>
          Math.abs((c.bearing || 0) - (updated[i]?.bearing || 0)) > 0.5
        )
        if (changed) state.setRwrContacts(updated)
      }

      // --- EW jamming lock-break mechanics ---
      const ewJammers = state.ewJammers
      if (enemy.radarMode === 'stt' || enemy.radarMode === 'scan') {
        const enemyFreq = enemy.radarMode === 'stt' ? 0.48 : 0.42
        const rangeKm = Math.sqrt(
          Math.pow(enemy.position[0] - newPos[0], 2) +
          Math.pow(enemy.position[2] - newPos[2], 2)
        ) / 1000

        const playerRCS = 22
        // Lock strength: closer + bigger RCS + stronger signal = harder to break
        const rangeFactor = clamp(1 - rangeKm / 150, 0.05, 1)
        const rcsFactor = Math.pow(playerRCS, 0.25) / 2.2
        const modeFactor = enemy.radarMode === 'stt' ? 1.0 : 0.6
        const lockStrength = rangeFactor * rcsFactor * modeFactor

        let totalJamPower = 0
        ewJammers.forEach(j => {
          if (!j.active || !j.mode) return
          const freqDist = Math.abs(j.freq - enemyFreq)
          if (freqDist > 0.06) return
          const overlap = clamp(1 - freqDist / 0.04, 0, 1)

          let effectiveness = 0
          if (j.mode === 'NJ') effectiveness = overlap * 0.5
          else if (j.mode === 'SJ') effectiveness = overlap * overlap * 0.8
          else if (j.mode === 'DRFM') effectiveness = overlap * 0.7
          else if (j.mode === 'RGPO') effectiveness = overlap * 0.4
          totalJamPower += effectiveness
        })

        if (totalJamPower > lockStrength && enemy.radarMode === 'stt') {
          state.setEnemyState({ radarMode: 'scan' })
          const currentRwr = state.rwrContacts
          if (currentRwr.length > 0) {
            state.setRwrContacts(currentRwr.map(c =>
              c.id === 'concord' ? { ...c, sttLock: false, symbol: '2' as const, newContact: false } : c
            ))
          }
        }
      }

      // --- Break locks on contacts outside forward hemisphere (±90°) ---
      const lockState = state.ewLockState
      if (Object.keys(lockState).length > 0) {
        const rdx2 = -(enemy.position[0] - newPos[0])
        const rdz2 = enemy.position[2] - newPos[2]
        const enemyBrg = ((Math.atan2(rdx2, rdz2) * 180 / Math.PI) + 360) % 360
        const relBrg = ((enemyBrg - newHeading + 540) % 360) - 180
        if (Math.abs(relBrg) > 90) {
          const cleaned: Record<string, 'soft' | 'hard'> = {}
          let anyRemoved = false
          for (const [id, lock] of Object.entries(lockState)) {
            if (id === 'Σ') {
              anyRemoved = true
            } else {
              cleaned[id] = lock
            }
          }
          if (anyRemoved) {
            state.setEwLockState(() => cleaned)
          }
        }
      }

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return null
}
