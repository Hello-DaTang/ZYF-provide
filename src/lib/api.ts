import type {
  Alert,
  ApiErrorResponse,
  Building,
  ChatApiMessage,
  ChatAssistantResponse,
  Device,
  DeviceDetail,
  WorkOrder,
  WorkOrderDraft,
  WorkOrderStatus,
} from './types'

interface DeviceQueryParams {
  [key: string]: string | undefined
  buildingId?: string
  status?: string
  type?: string
}

interface AlertQueryParams {
  [key: string]: string | boolean | undefined
  buildingId?: string
  level?: string
  acknowledged?: boolean
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    ...init,
  })

  if (!response.ok) {
    let message = `请求失败：HTTP ${response.status}`

    try {
      const errorBody = (await response.json()) as ApiErrorResponse
      message = errorBody.message || errorBody.error || message
    } catch {
      // Ignore malformed error bodies.
    }

    throw new Error(message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

function buildQuery(params: Record<string, string | boolean | undefined>) {
  const search = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === '') {
      return
    }
    search.set(key, String(value))
  })

  const query = search.toString()
  return query ? `?${query}` : ''
}

export function fetchBuildings() {
  return request<Building[]>('/api/buildings')
}

export function fetchDevices(params: DeviceQueryParams) {
  return request<Device[]>(`/api/devices${buildQuery(params)}`)
}

export function fetchDeviceDetail(deviceId: string) {
  return request<DeviceDetail>(`/api/devices/${deviceId}`)
}

export function fetchAlerts(params: AlertQueryParams) {
  return request<Alert[]>(`/api/alerts${buildQuery(params)}`)
}

export function acknowledgeAlert(alertId: string) {
  return request<{ id: string; acknowledged: boolean }>(`/api/alerts/${alertId}/ack`, {
    method: 'POST',
  })
}

export function fetchWorkOrders(status?: WorkOrderStatus | 'all') {
  return request<WorkOrder[]>(
    `/api/work-orders${buildQuery({
      status: status && status !== 'all' ? status : undefined,
    })}`,
  )
}

export function createWorkOrder(payload: WorkOrderDraft) {
  return request<WorkOrder>('/api/work-orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateWorkOrderStatus(workOrderId: string, status: WorkOrderStatus) {
  return request<WorkOrder>(`/api/work-orders/${workOrderId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export function sendChat(messages: ChatApiMessage[]) {
  return request<ChatAssistantResponse>('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ messages }),
  })
}
