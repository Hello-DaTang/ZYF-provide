import { useMemo } from 'react'
import { DEVICE_STATUS_META, DEVICE_TYPE_META, getStatusCounts, getTypeCounts } from '../lib/domain'
import type { Device } from '../lib/types'
import { DeviceAlertPanel } from './DeviceAlertPanel'
import { DeviceDetailPanel } from './DeviceDetailPanel'
import { StatusBadge } from './StatusBadge'
import { formatDateTime, formatDeviceLocation } from '../lib/domain'

interface DashboardViewProps {
  activeBuildingId: string
  allDevices: Device[]
  devices: Device[]
  devicesError: unknown
  devicesLoading: boolean
  selectedDeviceId: string | null
  onCreateWorkOrder: (device: Device) => void
  onSelectDevice: (deviceId: string | null) => void
}

export function DashboardView({
  activeBuildingId,
  allDevices,
  devices,
  devicesError,
  devicesLoading,
  selectedDeviceId,
  onCreateWorkOrder,
  onSelectDevice,
}: DashboardViewProps) {
  const typeCounts = useMemo(() => getTypeCounts(allDevices), [allDevices])
  const statusCounts = useMemo(() => getStatusCounts(allDevices), [allDevices])

  return (
    <>
      <section className="summary-grid">
        {Object.entries(DEVICE_TYPE_META).map(([type, meta]) => (
          <article key={type} className="metric-card">
            <span className="eyebrow">{meta.short}</span>
            <strong>{meta.label}</strong>
            <p>{typeCounts[type as keyof typeof typeCounts]} 台设备</p>
          </article>
        ))}
      </section>

      <section className="status-overview">
        {Object.entries(DEVICE_STATUS_META).map(([status, meta]) => (
          <article key={status} className="status-card">
            <StatusBadge prefix={meta.dot} tone={meta.tone}>
              {meta.label}
            </StatusBadge>
            <strong>{statusCounts[status as keyof typeof statusCounts]}</strong>
          </article>
        ))}
      </section>

      <section className="content-grid">
        <article className="section-card">
          <div className="section-card__header">
            <div>
              <span className="eyebrow">Fleet Table</span>
              <h3>设备列表</h3>
            </div>
            <span className="data-count">{devices.length} 台</span>
          </div>

          {devicesLoading ? <div className="panel-placeholder">设备数据加载中...</div> : null}

          {devicesError ? (
            <div className="inline-error">
              {devicesError instanceof Error
                ? devicesError.message
                : '设备数据加载失败'}
            </div>
          ) : null}

          {!devicesLoading && !devicesError && devices.length === 0 ? (
            <div className="panel-placeholder">当前筛选条件下没有设备</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>设备名称</th>
                    <th>位置</th>
                    <th>类型</th>
                    <th>状态</th>
                    <th>最后更新</th>
                  </tr>
                </thead>
                <tbody>
                  {devices.map((device) => {
                    const statusMeta = DEVICE_STATUS_META[device.status]
                    return (
                      <tr
                        key={device.id}
                        className={
                          device.id === selectedDeviceId ? 'is-selected-row' : undefined
                        }
                        onClick={() => onSelectDevice(device.id)}
                      >
                        <td>
                          <strong>{device.name}</strong>
                        </td>
                        <td>{formatDeviceLocation(device)}</td>
                        <td>{DEVICE_TYPE_META[device.type].label}</td>
                        <td>
                          <StatusBadge prefix={statusMeta.dot} tone={statusMeta.tone}>
                            {statusMeta.label}
                          </StatusBadge>
                        </td>
                        <td>{formatDateTime(device.lastUpdated)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <DeviceAlertPanel
          buildingId={activeBuildingId}
          onAlertClick={(alert) => onSelectDevice(alert.deviceId)}
        />
      </section>

      <DeviceDetailPanel
        deviceId={selectedDeviceId}
        isOpen={Boolean(selectedDeviceId)}
        onClose={() => onSelectDevice(null)}
        onCreateWorkOrder={onCreateWorkOrder}
      />
    </>
  )
}
