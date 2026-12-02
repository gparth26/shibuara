import type {
  Machine,
  MachineParameter,
  ParameterCategory,
  ParameterDefinition,
  TelemetrySnapshot,
} from '../types'

/**
 * PARAMETER CATALOG
 * -----------------
 * Every signal the dashboard knows how to show. To add a new signal later,
 * add one entry here — the dashboard and the Customize panel pick it up
 * automatically. No card code needs to change.
 *
 * opcNodeId is null on purpose: real node IDs must come from the machine's
 * OPC UA server (see `python opcua_collector.py --browse`). Never type in
 * made-up node IDs.
 *
 * Later this list will be read from Firestore:
 *   machines/{machineId}/parameters/{parameterId}
 */

export const PARAMETER_CATEGORIES: ParameterCategory[] = [
  'Temperature',
  'Production',
  'Pressure',
  'Injection & screw',
  'Clamping',
  'Machine health',
]

export const PARAMETER_CATALOG: ParameterDefinition[] = [
  // Temperature
  { id: 'barrel_feed_throat_temp', name: 'Barrel feed throat temperature', category: 'Temperature', unit: '°C', dataType: 'number', decimals: 0, description: 'Feed throat (hopper) zone temperature', opcNodeId: null },
  { id: 'barrel_h1_temp', name: 'Barrel zone H1 temperature', category: 'Temperature', unit: '°C', dataType: 'number', decimals: 0, description: 'Barrel heater zone 1 (front)', opcNodeId: null },
  { id: 'barrel_h2_temp', name: 'Barrel zone H2 temperature', category: 'Temperature', unit: '°C', dataType: 'number', decimals: 0, description: 'Barrel heater zone 2', opcNodeId: null },
  { id: 'barrel_h3_temp', name: 'Barrel zone H3 temperature', category: 'Temperature', unit: '°C', dataType: 'number', decimals: 0, description: 'Barrel heater zone 3', opcNodeId: null },
  { id: 'barrel_h4_temp', name: 'Barrel zone H4 temperature', category: 'Temperature', unit: '°C', dataType: 'number', decimals: 0, description: 'Barrel heater zone 4 (rear)', opcNodeId: null },
  { id: 'nozzle_temp', name: 'Nozzle temperature', category: 'Temperature', unit: '°C', dataType: 'number', decimals: 0, description: 'Nozzle heater zone (HN)', opcNodeId: null },
  { id: 'oil_temp', name: 'Oil temperature', category: 'Temperature', unit: '°C', dataType: 'number', decimals: 0, description: 'Hydraulic oil temperature', opcNodeId: null },
  { id: 'mould_temp', name: 'Mould temperature', category: 'Temperature', unit: '°C', dataType: 'number', decimals: 0, description: 'Mould temperature (only if the machine reports it)', opcNodeId: null },

  // Production
  { id: 'cycle_count', name: 'Total cycle count', category: 'Production', unit: 'cycles', dataType: 'number', decimals: 0, description: 'Machine shot counter', opcNodeId: null },
  { id: 'good_parts', name: 'Good parts', category: 'Production', unit: 'pcs', dataType: 'number', decimals: 0, description: 'Good parts produced today', opcNodeId: null },
  { id: 'rejected_parts', name: 'Rejected parts', category: 'Production', unit: 'pcs', dataType: 'number', decimals: 0, description: 'Rejected parts today', opcNodeId: null },
  { id: 'cycle_time', name: 'Current cycle time', category: 'Production', unit: 'sec', dataType: 'number', decimals: 1, description: 'Last completed cycle', opcNodeId: null },
  { id: 'avg_cycle_time', name: 'Average cycle time', category: 'Production', unit: 'sec', dataType: 'number', decimals: 1, description: 'Average over the current shift', opcNodeId: null },
  { id: 'ideal_cycle_time', name: 'Ideal cycle time', category: 'Production', unit: 'sec', dataType: 'number', decimals: 1, description: 'Set / ideal cycle time', opcNodeId: null },
  { id: 'production_target', name: 'Production target', category: 'Production', unit: 'pcs', dataType: 'number', decimals: 0, description: 'Target for today', opcNodeId: null },
  { id: 'production_rate', name: 'Production rate', category: 'Production', unit: 'shots/h', dataType: 'number', decimals: 0, description: 'Shots per hour at current cycle time', opcNodeId: null },

  // Pressure
  { id: 'injection_pressure', name: 'Injection pressure', category: 'Pressure', unit: 'bar', dataType: 'number', decimals: 0, description: 'Peak injection pressure', opcNodeId: null },
  { id: 'holding_pressure', name: 'Holding pressure', category: 'Pressure', unit: 'bar', dataType: 'number', decimals: 0, description: 'Hold / pack pressure', opcNodeId: null },
  { id: 'hydraulic_pressure', name: 'Hydraulic pressure', category: 'Pressure', unit: 'bar', dataType: 'number', decimals: 0, description: 'System hydraulic pressure', opcNodeId: null },

  // Injection & screw
  { id: 'injection_speed', name: 'Injection speed', category: 'Injection & screw', unit: 'mm/s', dataType: 'number', decimals: 0, description: 'Peak injection speed', opcNodeId: null },
  { id: 'screw_position', name: 'Screw position', category: 'Injection & screw', unit: 'mm', dataType: 'number', decimals: 1, description: 'Current screw position', opcNodeId: null },
  { id: 'screw_rpm', name: 'Screw rotation speed', category: 'Injection & screw', unit: 'rpm', dataType: 'number', decimals: 0, description: 'Screw speed during charging', opcNodeId: null },
  { id: 'charging_time', name: 'Plasticizing (charging) time', category: 'Injection & screw', unit: 'sec', dataType: 'number', decimals: 1, description: 'Time to charge the next shot', opcNodeId: null },

  // Clamping
  { id: 'clamp_force', name: 'Clamping force', category: 'Clamping', unit: 'kN', dataType: 'number', decimals: 0, description: 'Actual clamping force', opcNodeId: null },
  { id: 'clamp_position', name: 'Clamp position', category: 'Clamping', unit: 'mm', dataType: 'number', decimals: 1, description: 'Moving platen position', opcNodeId: null },

  // Machine health
  { id: 'machine_state', name: 'Machine state', category: 'Machine health', unit: '', dataType: 'text', description: 'Running / idle / stopped / alarm', opcNodeId: null },
  { id: 'uptime', name: 'Uptime (today)', category: 'Machine health', unit: 'h', dataType: 'number', decimals: 1, description: 'Running hours today', opcNodeId: null },
  { id: 'downtime', name: 'Downtime (today)', category: 'Machine health', unit: 'h', dataType: 'number', decimals: 1, description: 'Stopped hours today', opcNodeId: null },
  { id: 'active_alarms', name: 'Active alarms', category: 'Machine health', unit: '', dataType: 'number', decimals: 0, description: 'Number of active alarms', opcNodeId: null },
  { id: 'error_code', name: 'Error code', category: 'Machine health', unit: '', dataType: 'text', description: 'Most recent error code', opcNodeId: null },
  { id: 'last_communication', name: 'Last communication', category: 'Machine health', unit: '', dataType: 'text', description: 'Last message from the factory edge service', opcNodeId: null },
]

/** Shown on first login, and restored by "Reset defaults". */
export const DEFAULT_SELECTED_PARAMETERS: string[] = [
  'machine_state',
  'cycle_count',
  'good_parts',
  'cycle_time',
  'barrel_h1_temp',
  'nozzle_temp',
  'injection_pressure',
  'hydraulic_pressure',
]

/**
 * Not every machine has every signal. Until the real catalog comes from
 * OPC UA, this demo list marks a few signals as unavailable per machine.
 */
const DEMO_UNAVAILABLE: Record<string, string[]> = {
  'machine-03': ['mould_temp'],
}

/** The catalog for one machine, with availability filled in. */
export function getMachineParameters(machineId: string): MachineParameter[] {
  const unavailable = DEMO_UNAVAILABLE[machineId] ?? []
  return PARAMETER_CATALOG.map(parameter => ({
    ...parameter,
    available: !unavailable.includes(parameter.id),
  }))
}

/** Defaults limited to what this machine actually supports. */
export function getDefaultSelection(machineId: string): string[] {
  const available = new Set(getMachineParameters(machineId).filter(p => p.available).map(p => p.id))
  return DEFAULT_SELECTED_PARAMETERS.filter(id => available.has(id))
}

/** Drop unknown / unavailable ids (e.g. a signal removed from the catalog). */
export function sanitizeSelection(machineId: string, ids: unknown): string[] {
  if (!Array.isArray(ids)) return []
  const available = new Set(getMachineParameters(machineId).filter(p => p.available).map(p => p.id))
  return Array.from(new Set(ids.filter((id): id is string => typeof id === 'string' && available.has(id))))
}

const round = (value: number, decimals = 0) => {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

/**
 * DEMO TELEMETRY — sample values only, NOT machine readings.
 * Will be replaced by machines/{machineId}/telemetry/latest from Firestore.
 */
export function getDemoTelemetry(machine: Machine): TelemetrySnapshot {
  const running = machine.status !== 'Idle'
  const cycle = machine.cycleTime
  const t = machine.temperature
  const rejects = Math.round(machine.production * 0.02)

  return {
    barrel_feed_throat_temp: 48,
    barrel_h1_temp: t,
    barrel_h2_temp: t - 5,
    barrel_h3_temp: t - 12,
    barrel_h4_temp: t - 20,
    nozzle_temp: t + 4,
    oil_temp: 42,
    mould_temp: 55,

    cycle_count: 184_000 + machine.production,
    good_parts: machine.production - rejects,
    rejected_parts: rejects,
    cycle_time: cycle,
    avg_cycle_time: round(cycle * 1.03, 1),
    ideal_cycle_time: round(cycle * 0.92, 1),
    production_target: machine.target,
    production_rate: cycle > 0 ? Math.round(3600 / cycle) : 0,

    injection_pressure: machine.pressure,
    holding_pressure: Math.round(machine.pressure * 0.6),
    hydraulic_pressure: running ? 138 : 0,

    injection_speed: running ? 85 : 0,
    screw_position: running ? 32.5 : 0,
    screw_rpm: running ? 120 : 0,
    charging_time: running ? 6.8 : 0,

    clamp_force: running ? 1470 : 0,
    clamp_position: running ? 0 : 350,

    machine_state: machine.status,
    uptime: running ? 6.7 : 2.1,
    downtime: running ? 0.4 : 5.0,
    active_alarms: machine.status === 'Alarm' ? 1 : 0,
    error_code: machine.status === 'Alarm' ? 'Demo alarm' : 'None',
    last_communication: 'Not connected',
  }
}
