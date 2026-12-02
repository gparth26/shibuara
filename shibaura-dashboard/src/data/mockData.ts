import type { Machine, Parameter } from '../types'

export const machines: Machine[] = [
  { id: 'machine-01', name: 'Injection Moulding 01', model: 'Shibaura EC-SXII', status: 'Running', cycleTime: 28.4, temperature: 218, pressure: 142, production: 824, target: 1000 },
  { id: 'machine-02', name: 'Injection Moulding 02', model: 'Shibaura EC-SXII', status: 'Idle', cycleTime: 0, temperature: 204, pressure: 0, production: 612, target: 800 },
  { id: 'machine-03', name: 'Injection Moulding 03', model: 'Shibaura ISG', status: 'Alarm', cycleTime: 31.2, temperature: 231, pressure: 156, production: 391, target: 900 },
]

export const parameters: Parameter[] = [
  { id: 'p1', name: 'Mould temperature', nodeId: 'ns=2;s=Machine.MouldTemperature', value: 218, unit: '°C', min: 100, max: 300, description: 'Target mould temperature', writable: true },
  { id: 'p2', name: 'Injection pressure', nodeId: 'ns=2;s=Machine.InjectionPressure', value: 142, unit: 'bar', min: 0, max: 250, description: 'Maximum injection pressure', writable: true },
  { id: 'p3', name: 'Holding time', nodeId: 'ns=2;s=Machine.HoldingTime', value: 4.5, unit: 's', min: 0, max: 30, description: 'Pressure holding duration', writable: true },
  { id: 'p4', name: 'Cooling time', nodeId: 'ns=2;s=Machine.CoolingTime', value: 12, unit: 's', min: 0, max: 120, description: 'Part cooling duration', writable: true },
  { id: 'p5', name: 'Actual cycle count', nodeId: 'ns=2;s=Machine.CycleCount', value: 824, unit: 'cycles', min: 0, max: 1000000, description: 'Read-only production counter', writable: false },
]
