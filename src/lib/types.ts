export type DeviceStatus = 'normal' | 'warning' | 'fault' | 'offline'
export type DeviceType =
  | 'elevator'
  | 'hvac'
  | 'pump'
  | 'lighting'
  | 'fire_pressure'
export type AlertLevel = 'critical' | 'warning' | 'info'
export type WorkOrderStatus =
  | 'pending'
  | 'assigned'
  | 'in_progress'
  | 'completed'
export type WorkOrderPriority = 'high' | 'medium' | 'low'

export type DeviceStatusFilter = DeviceStatus | 'all'
export type DeviceTypeFilter = DeviceType | 'all'
export type WorkOrderStatusFilter = WorkOrderStatus | 'all'

export interface Building {
  id: string
  name: string
  floors: number
  deviceCount: number
}

export interface Device {
  id: string
  name: string
  type: DeviceType
  typeName: string
  buildingId: string
  floor: number
  status: DeviceStatus
  lastUpdated: string
}

export interface Alert {
  id: string
  deviceId: string
  deviceName: string
  buildingId: string
  level: AlertLevel
  message: string
  timestamp: string
  acknowledged: boolean
}

export interface DeviceDetail extends Device {
  alerts: Alert[]
}

export interface WorkOrder {
  id: string
  title: string
  description: string
  deviceId: string
  deviceName: string
  status: WorkOrderStatus
  priority: WorkOrderPriority
  createdAt: string
  updatedAt: string
}

export interface WorkOrderDraft {
  title: string
  description: string
  deviceId: string
  priority: WorkOrderPriority
}

export interface ApiErrorResponse {
  error: string
  message: string
}

export interface ChatToolCall {
  id: string
  type: 'function'
  function: {
    name: string
    arguments: string
  }
}

export type ChatApiMessage =
  | {
      role: 'user'
      content: string
    }
  | {
      role: 'assistant'
      content: string | null
      tool_calls?: ChatToolCall[]
    }
  | {
      role: 'tool'
      tool_call_id: string
      content: string
    }

export interface ChatAssistantResponse {
  role: 'assistant'
  content: string | null
  tool_calls?: ChatToolCall[]
}

export interface ToolActivity {
  id: string
  kind: 'tool'
  name: string
  args: Record<string, unknown>
  state: 'running' | 'success' | 'error'
  summary?: string
  error?: string
  linkedDeviceId?: string
  linkedWorkOrderId?: string
}

export interface ChatBubble {
  id: string
  kind: 'message'
  role: 'user' | 'assistant'
  content: string
}

export type ChatEntry = ChatBubble | ToolActivity
