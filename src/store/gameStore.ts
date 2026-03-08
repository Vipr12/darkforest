import { create } from 'zustand'
import type { WarpState, GridObject, RWRContact } from '@/types/game'

export interface ShipState {
  position: [number, number, number]
  shield: number
  shieldMax: number
  armor: number
  armorMax: number
  hull: number
  hullMax: number
  capacitor: number
  capacitorMax: number
  /** Target subwarp speed 0–215 m/s */
  targetSpeed: number
  /** Microwarp drive active (1200 m/s for 20s) */
  mwdActive: boolean
  /** Seconds remaining on MWD cycle */
  mwdRemaining: number
  /** Bearing in degrees 0–360 (azimuth) */
  bearing: number
  /** Inclination in degrees -90 (down) to +90 (up) from horizontal */
  inclination: number
  /** Actual heading 0–360 (driven by movement system turning toward bearing) */
  actualHeading: number
  /** Actual speed in m/s (gradually accelerates toward targetSpeed) */
  actualSpeed: number
  /** Actual inclination (gradually turns toward desired inclination) */
  actualInclination: number
  /** Visual roll angle in degrees from turning (negative = roll left, positive = roll right) */
  rollAngle: number
  /** Thermal signature in Kelvin */
  thermalSignature: number
  /** Radio signature in dB */
  radioSignature: number
  /** IRST polarity mode */
  irstMode: 'BHOT' | 'WHOT'
  /** Laser range reading in meters (-1 = no return) */
  laserRange: number
  /** IRST zoom level 1–10x */
  irstZoom: number
}

export type EnemyRadarMode = 'off' | 'scan' | 'stt' | 'deception'

export interface EnemyState {
  thrustersOn: boolean
  shieldsUp: boolean
  speed: number
  heading: number
  radarMode: EnemyRadarMode
  position: [number, number, number]
  missileLaunched: boolean
}

interface GameState {
  currentCelestialId: string
  ship: ShipState
  enemy: EnemyState
  warpState: WarpState
  warpTargetId: string | null
  selectedTargetId: string | null
  gridObjects: GridObject[]
  rwrContacts: RWRContact[]
  ewLockState: Record<string, 'soft' | 'hard'>
  ewIffState: Record<string, string>
  ewRadarOn: boolean
  ewRadarMode: string
  ewRadarPower: number
  ewRadarFreq: number
  ewRadarPRF: string
  ewJammers: { mode: string | null; active: boolean; freq: number }[]
  setEwJammers: (jammers: { mode: string | null; active: boolean; freq: number }[]) => void
  setEwLockState: (updater: (prev: Record<string, 'soft' | 'hard'>) => Record<string, 'soft' | 'hard'>) => void
  setEwIffState: (updater: (prev: Record<string, string>) => Record<string, string>) => void
  setEwRadar: (partial: Partial<{ radarOn: boolean; radarMode: string; radarPower: number; radarFreq: number; radarPRF: string }>) => void
  setRwrContacts: (contacts: RWRContact[]) => void
  setEnemyState: (partial: Partial<EnemyState>) => void
  setCurrentCelestial: (id: string) => void
  setWarpState: (state: WarpState, targetId?: string | null) => void
  setSelectedTarget: (id: string | null) => void
  setGridObjects: (objects: GridObject[]) => void
  setShipState: (partial: Partial<ShipState>) => void
  setTargetSpeed: (mps: number) => void
  setMwdActive: (active: boolean) => void
  setMwdRemaining: (seconds: number) => void
  setBearing: (deg: number) => void
  setInclination: (deg: number) => void
  setActualHeading: (deg: number) => void
  setActualSpeed: (mps: number) => void
  setActualInclination: (deg: number) => void
  startWarp: (targetCelestialId: string) => void
  finishWarp: () => void
}

const defaultShipState: ShipState = {
  position: [0, 0, 0],
  shield: 5000,
  shieldMax: 5000,
  armor: 4000,
  armorMax: 4000,
  hull: 6000,
  hullMax: 6000,
  capacitor: 800,
  capacitorMax: 800,
  targetSpeed: 0,
  mwdActive: false,
  mwdRemaining: 0,
  bearing: 0,
  inclination: 0,
  actualHeading: 0,
  actualSpeed: 0,
  actualInclination: 0,
  rollAngle: 0,
  thermalSignature: 285,
  radioSignature: -42,
  irstMode: 'BHOT',
  laserRange: -1,
  irstZoom: 2,
}

const defaultEnemyState: EnemyState = {
  thrustersOn: true,
  shieldsUp: true,
  speed: 0,
  heading: 90,
  radarMode: 'off',
  position: [0, 0, 20000],
  missileLaunched: false,
}

export const useGameStore = create<GameState>((set) => ({
  currentCelestialId: 'planet-1',
  ship: defaultShipState,
  enemy: defaultEnemyState,
  warpState: 'idle',
  warpTargetId: null,
  selectedTargetId: null,
  gridObjects: [],
  rwrContacts: [],
  ewLockState: {},
  ewIffState: {},
  ewRadarOn: false,
  ewRadarMode: 'RWS',
  ewRadarPower: 50,
  ewRadarFreq: 0.5,
  ewRadarPRF: 'MED',
  ewJammers: [
    { mode: null, active: false, freq: 0.2 },
    { mode: null, active: false, freq: 0.4 },
    { mode: null, active: false, freq: 0.6 },
    { mode: null, active: false, freq: 0.8 },
  ],
  setEwJammers: (jammers) => set({ ewJammers: jammers }),
  setEwLockState: (updater) =>
    set((s) => ({ ewLockState: updater(s.ewLockState) })),
  setEwIffState: (updater) =>
    set((s) => ({ ewIffState: updater(s.ewIffState) })),
  setEwRadar: (partial) =>
    set((s) => ({
      ...(partial.radarOn !== undefined ? { ewRadarOn: partial.radarOn } : {}),
      ...(partial.radarMode !== undefined ? { ewRadarMode: partial.radarMode } : {}),
      ...(partial.radarPower !== undefined ? { ewRadarPower: partial.radarPower } : {}),
      ...(partial.radarFreq !== undefined ? { ewRadarFreq: partial.radarFreq } : {}),
      ...(partial.radarPRF !== undefined ? { ewRadarPRF: partial.radarPRF } : {}),
    })),
  setRwrContacts: (contacts) => set({ rwrContacts: contacts }),
  setEnemyState: (partial) =>
    set((s) => ({ enemy: { ...s.enemy, ...partial } })),

  setCurrentCelestial: (id) => set({ currentCelestialId: id }),
  setWarpState: (state, targetId = null) =>
    set({ warpState: state, warpTargetId: targetId ?? null }),
  setSelectedTarget: (id) => set({ selectedTargetId: id }),
  setGridObjects: (objects) => set({ gridObjects: objects }),
  setShipState: (partial) =>
    set((s) => ({ ship: { ...s.ship, ...partial } })),
  setTargetSpeed: (mps) =>
    set((s) => ({ ship: { ...s.ship, targetSpeed: Math.max(0, Math.min(215, mps)) } })),
  setMwdActive: (active) =>
    set((s) => ({
      ship: {
        ...s.ship,
        mwdActive: active,
        mwdRemaining: active ? 20 : 0,
      },
    })),
  setMwdRemaining: (seconds) =>
    set((s) => ({ ship: { ...s.ship, mwdRemaining: Math.max(0, seconds) } })),
  setBearing: (deg) =>
    set((s) => ({
      ship: { ...s.ship, bearing: ((deg % 360) + 360) % 360 },
    })),
  setInclination: (deg) =>
    set((s) => ({
      ship: {
        ...s.ship,
        inclination: Math.max(-90, Math.min(90, deg)),
      },
    })),
  setActualHeading: (deg) =>
    set((s) => ({
      ship: { ...s.ship, actualHeading: ((deg % 360) + 360) % 360 },
    })),
  setActualSpeed: (mps) =>
    set((s) => ({ ship: { ...s.ship, actualSpeed: Math.max(0, mps) } })),
  setActualInclination: (deg) =>
    set((s) => ({
      ship: { ...s.ship, actualInclination: Math.max(-90, Math.min(90, deg)) },
    })),

  startWarp: (targetCelestialId: string) =>
    set({ warpState: 'aligning', warpTargetId: targetCelestialId }),
  finishWarp: () =>
    set((s) => ({
      currentCelestialId: s.warpTargetId ?? s.currentCelestialId,
      warpState: 'idle',
      warpTargetId: null,
    })),
}))
