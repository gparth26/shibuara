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
