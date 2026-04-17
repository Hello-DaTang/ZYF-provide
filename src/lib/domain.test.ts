import { describe, expect, it } from 'vitest'
import { filterDevices, getNextWorkOrderStatus } from './domain'
import type { Device } from './types'

const devices: Device[] = [
  {
    id: 'elevator_001',
    name: '电梯_001',
    type: 'elevator',
    typeName: '电梯',
    buildingId: 'B1',
    floor: 1,
    status: 'normal',
    lastUpdated: '2026-04-15T10:00:00Z',
  },
  {
    id: 'hvac_008',
    name: '空调_008',
    type: 'hvac',
    typeName: '空调',
    buildingId: 'B3',
    floor: 5,
    status: 'fault',
    lastUpdated: '2026-04-15T10:00:00Z',
  },
  {
    id: 'lighting_002',
    name: '照明_002',
    type: 'lighting',
    typeName: '照明',
    buildingId: 'B1',
    floor: 6,
    status: 'offline',
    lastUpdated: '2026-04-15T10:00:00Z',
  },
]

describe('domain helpers', () => {
  it('filters devices by status and type together', () => {
    const result = filterDevices(devices, {
      status: 'fault',
      type: 'hvac',
    })

    expect(result).toHaveLength(1)
    expect(result[0]?.id).toBe('hvac_008')
  })

  it('returns the next valid work-order status', () => {
    expect(getNextWorkOrderStatus('pending')).toBe('assigned')
    expect(getNextWorkOrderStatus('assigned')).toBe('in_progress')
    expect(getNextWorkOrderStatus('in_progress')).toBe('completed')
    expect(getNextWorkOrderStatus('completed')).toBeNull()
  })
})
