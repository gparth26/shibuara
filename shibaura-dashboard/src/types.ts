export type MachineStatus = 'Running' | 'Idle' | 'Alarm'

export interface Machine {
  id: string
  name: string
  model: string
  status: MachineStatus
  cycleTime: number
  temperature: number
  pressure: number
  production: number
  target: number
}

export interface Parameter {
  id: string
  name: string
  nodeId: string
  value: number
  unit: string
  min: number
  max: number
  description: string
  writable: boolean
}

// ---------------------------------------------------------------------------
// Customizable dashboard
// ---------------------------------------------------------------------------

export type ParameterCategory =
  | 'Temperature'
  | 'Production'
  | 'Pressure'
  | 'Injection & screw'
  | 'Clamping'
  | 'Machine health'

/** One signal a machine can expose. This is the "parameter catalog" entry. */
export interface ParameterDefinition {
  id: string
  name: string
  category: ParameterCategory
  unit: string
  dataType: 'number' | 'text'
  description: string
  /** Number of decimals to show for numeric values. */
  decimals?: number
  /**
   * Real OPC UA node ID from the machine's server.
   * Stays null until it is read from the machine (never invented).
   */
  opcNodeId: string | null
}

/** A catalog entry plus whether this particular machine supports it. */
export interface MachineParameter extends ParameterDefinition {
  available: boolean
}

export type TelemetryValue = number | string

/** Latest readings for one machine, keyed by parameter id. */
export type TelemetrySnapshot = Record<string, TelemetryValue>

/** Stored at users/{uid}/dashboardPreferences/{machineId} */
export interface DashboardPreferences {
  machineId: string
  selectedParameters: string[]
  layout: 'grid'
}
