import { useQuery } from '@tanstack/react-query'
import { fetchDeviceDetail } from '../lib/api'
import {
  ALERT_LEVEL_META,
  DEVICE_STATUS_META,
  DEVICE_TYPE_META,
  formatDateTime,
  formatDeviceLocation,
} from '../lib/domain'
import type { Device } from '../lib/types'
import { StatusBadge } from './StatusBadge'

interface DeviceDetailPanelProps {
  deviceId: string | null
  isOpen: boolean
  onClose: () => void
  onCreateWorkOrder: (device: Device) => void
}

export function DeviceDetailPanel({
  deviceId,
  isOpen,
  onClose,
  onCreateWorkOrder,
}: DeviceDetailPanelProps) {
  const deviceDetailQuery = useQuery({
    queryKey: ['device-detail', deviceId],
    queryFn: () => fetchDeviceDetail(deviceId ?? ''),
    enabled: isOpen && Boolean(deviceId),
  })

  if (!isOpen || !deviceId) {
    return null
  }

  const detail = deviceDetailQuery.data

  return (
    <div className="drawer-layer" role="presentation">
      <button className="drawer-backdrop" onClick={onClose} type="button" />
      <aside className="detail-drawer" aria-label="设备详情">
        <div className="detail-drawer__header">
          <div>
            <span className="eyebrow">Device Detail</span>
            <h3>{detail?.name ?? '加载设备详情...'}</h3>
          </div>
          <button className="icon-button" onClick={onClose} type="button">
            关闭
          </button>
        </div>

        {deviceDetailQuery.isLoading ? (
          <div className="panel-placeholder">正在加载设备详情...</div>
        ) : null}

        {deviceDetailQuery.error ? (
          <div className="inline-error">
            {deviceDetailQuery.error instanceof Error
              ? deviceDetailQuery.error.message
              : '设备详情加载失败'}
          </div>
        ) : null}

        {detail ? (
          <>
            <div className="detail-metadata">
              <div>
                <span>设备位置</span>
                <strong>{formatDeviceLocation(detail)}</strong>
              </div>
              <div>
                <span>设备类型</span>
                <strong>{DEVICE_TYPE_META[detail.type].label}</strong>
              </div>
              <div>
                <span>设备状态</span>
                <StatusBadge
                  prefix={DEVICE_STATUS_META[detail.status].dot}
                  tone={DEVICE_STATUS_META[detail.status].tone}
                >
                  {DEVICE_STATUS_META[detail.status].label}
                </StatusBadge>
              </div>
              <div>
                <span>最后更新</span>
                <strong>{formatDateTime(detail.lastUpdated)}</strong>
              </div>
            </div>

            <div className="detail-alerts">
              <div className="section-card__header">
                <div>
                  <span className="eyebrow">Recent Alerts</span>
                  <h4>最近告警</h4>
                </div>
              </div>

              {detail.alerts.length === 0 ? (
                <div className="panel-placeholder">最近没有关联告警</div>
              ) : (
                <ul className="detail-alerts__list">
                  {detail.alerts.map((alert) => (
                    <li key={alert.id}>
                      <StatusBadge
                        prefix={ALERT_LEVEL_META[alert.level].dot}
                        tone={ALERT_LEVEL_META[alert.level].tone}
                      >
                        {ALERT_LEVEL_META[alert.level].label}
                      </StatusBadge>
                      <p>{alert.message}</p>
                      <small>{formatDateTime(alert.timestamp)}</small>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              className="primary-button"
              onClick={() => onCreateWorkOrder(detail)}
              type="button"
            >
              为该设备创建工单
            </button>
          </>
        ) : null}
      </aside>
    </div>
  )
}
