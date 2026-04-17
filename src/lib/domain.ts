import type {
  AlertLevel,
  Device,
  DeviceStatus,
  DeviceStatusFilter,
  DeviceType,
  DeviceTypeFilter,
  WorkOrderPriority,
  WorkOrderStatus,
} from './types'

export const DEFAULT_BUILDING_ID = 'B1'

export const DEVICE_TYPE_META: Record<DeviceType, { label: string; short: string }> = {
  elevator: { label: '电梯', short: 'ELV' },
  hvac: { label: '空调', short: 'HVAC' },
  pump: { label: '水泵', short: 'PUMP' },
  lighting: { label: '照明', short: 'LIGHT' },
  fire_pressure: { label: '消防', short: 'FIRE' },
}

export const DEVICE_TYPE_OPTIONS = [
  { value: 'all', label: '全部类型' },
  { value: 'elevator', label: '电梯' },
  { value: 'hvac', label: '空调' },
  { value: 'pump', label: '水泵' },
  { value: 'lighting', label: '照明' },
  { value: 'fire_pressure', label: '消防' },
] as const

export const DEVICE_STATUS_META: Record<
  DeviceStatus,
  { label: string; tone: string; dot: string }
> = {
  normal: { label: '正常', tone: 'safe', dot: '●' },
  warning: { label: '告警', tone: 'warn', dot: '▲' },
  fault: { label: '故障', tone: 'danger', dot: '✕' },
  offline: { label: '离线', tone: 'muted', dot: '○' },
}

export const ALERT_LEVEL_META: Record<
  AlertLevel,
  { label: string; tone: string; dot: string }
> = {
  critical: { label: '严重', tone: 'danger', dot: '▲' },
  warning: { label: '警告', tone: 'warn', dot: '▲' },
  info: { label: '信息', tone: 'info', dot: '●' },
}

export const WORK_ORDER_STATUS_META: Record<
  WorkOrderStatus,
  { label: string; tone: string }
> = {
  pending: { label: '待派单', tone: 'muted' },
  assigned: { label: '已派单', tone: 'info' },
  in_progress: { label: '处理中', tone: 'warn' },
  completed: { label: '已完成', tone: 'safe' },
}

export const PRIORITY_META: Record<WorkOrderPriority, { label: string; tone: string }> = {
  high: { label: '高', tone: 'danger' },
  medium: { label: '中', tone: 'warn' },
  low: { label: '低', tone: 'safe' },
}

export function getBuildingLabel(buildingId: string) {
  return `${buildingId}栋`
}

export function formatFloor(floor: number) {
  if (floor < 0) {
    return `B${Math.abs(floor)}`
  }
  return `${floor}F`
}

export function formatDeviceLocation(device: Pick<Device, 'buildingId' | 'floor'>) {
  return `${device.buildingId}-${formatFloor(device.floor)}`
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(value))
}

export function formatTime(value: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(value))
}

export function getNextWorkOrderStatus(status: WorkOrderStatus): WorkOrderStatus | null {
  if (status === 'pending') return 'assigned'
  if (status === 'assigned') return 'in_progress'
  if (status === 'in_progress') return 'completed'
  return null
}

export function filterDevices(
  devices: Device[],
  filters: { status: DeviceStatusFilter; type: DeviceTypeFilter },
) {
  return devices.filter((device) => {
    const statusMatches =
      filters.status === 'all' || device.status === filters.status
    const typeMatches = filters.type === 'all' || device.type === filters.type
    return statusMatches && typeMatches
  })
}

export function getStatusCounts(devices: Device[]) {
  return devices.reduce<Record<DeviceStatus, number>>(
    (counts, device) => ({
      ...counts,
      [device.status]: counts[device.status] + 1,
    }),
    {
      normal: 0,
      warning: 0,
      fault: 0,
      offline: 0,
    },
  )
}

export function getTypeCounts(devices: Device[]) {
  return devices.reduce<Record<DeviceType, number>>(
    (counts, device) => ({
      ...counts,
      [device.type]: counts[device.type] + 1,
    }),
    {
      elevator: 0,
      hvac: 0,
      pump: 0,
      lighting: 0,
      fire_pressure: 0,
    },
  )
}
