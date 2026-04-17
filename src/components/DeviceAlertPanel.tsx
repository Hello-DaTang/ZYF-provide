import { useCallback, useEffect, useState } from 'react'
import { ALERT_LEVEL_META, formatTime } from '../lib/domain'
import type { Alert } from '../lib/types'
import { StatusBadge } from './StatusBadge'

interface DeviceAlertPanelProps {
  buildingId: string
  onAlertClick?: (alert: Alert) => void
}

type AlertFilter = Alert['level'] | 'all' | 'unacknowledged'

export function DeviceAlertPanel({
  buildingId,
  onAlertClick,
}: DeviceAlertPanelProps) {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [filter, setFilter] = useState<AlertFilter>('all')
  const [loading, setLoading] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAlerts = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/alerts?buildingId=${buildingId}`)
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const data = (await response.json()) as Alert[]
      setAlerts(data)
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : '加载告警失败')
    } finally {
      setLoading(false)
    }
  }, [buildingId])

  useEffect(() => {
    void fetchAlerts()
  }, [fetchAlerts])

  useEffect(() => {
    if (!autoRefresh) {
      return undefined
    }

    const timer = window.setInterval(() => {
      void fetchAlerts()
    }, 5000)

    return () => window.clearInterval(timer)
  }, [autoRefresh, fetchAlerts])

  const handleAcknowledge = async (alertId: string) => {
    try {
      const response = await fetch(`/api/alerts/${alertId}/ack`, {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      setAlerts((currentAlerts) =>
        currentAlerts.map((alert) =>
          alert.id === alertId ? { ...alert, acknowledged: true } : alert,
        ),
      )
    } catch (ackError) {
      setError(
        ackError instanceof Error ? ackError.message : '确认告警失败，请稍后重试',
      )
    }
  }

  const filteredAlerts = alerts.filter((alert) => {
    if (filter === 'all') {
      return true
    }
    if (filter === 'unacknowledged') {
      return !alert.acknowledged
    }
    return alert.level === filter
  })

  return (
    <section className="alert-card">
      <div className="section-card__header">
        <div>
          <span className="eyebrow">Building Alerts</span>
          <h3>设备告警面板</h3>
        </div>
        <span className="data-count">{filteredAlerts.length} 条</span>
      </div>

      <div className="alert-toolbar">
        <select
          aria-label="告警过滤"
          value={filter}
          onChange={(event) => setFilter(event.target.value as AlertFilter)}
        >
          <option value="all">全部</option>
          <option value="critical">严重</option>
          <option value="warning">警告</option>
          <option value="info">信息</option>
          <option value="unacknowledged">未确认</option>
        </select>

        <label className="checkbox-field">
          <input
            checked={autoRefresh}
            onChange={(event) => setAutoRefresh(event.target.checked)}
            type="checkbox"
          />
          自动刷新
        </label>
      </div>

      {error ? <div className="inline-error">{error}</div> : null}

      {loading ? <div className="panel-placeholder">告警数据同步中...</div> : null}

      {!loading && filteredAlerts.length === 0 ? (
        <div className="panel-placeholder">当前筛选条件下暂无告警</div>
      ) : (
        <ul className="alert-list">
          {filteredAlerts.map((alert) => {
            const meta = ALERT_LEVEL_META[alert.level]
            return (
              <li
                key={alert.id}
                className={alert.acknowledged ? 'alert-item is-muted' : 'alert-item'}
                onClick={() => onAlertClick?.(alert)}
              >
                <div className="alert-item__content">
                  <div className="alert-item__topline">
                    <StatusBadge prefix={meta.dot} tone={meta.tone}>
                      {meta.label}
                    </StatusBadge>
                    <span className="alert-time">{formatTime(alert.timestamp)}</span>
                  </div>
                  <strong>{alert.deviceName}</strong>
                  <p>{alert.message}</p>
                </div>

                {!alert.acknowledged ? (
                  <button
                    className="ghost-button"
                    onClick={(event) => {
                      event.stopPropagation()
                      void handleAcknowledge(alert.id)
                    }}
                    type="button"
                  >
                    确认
                  </button>
                ) : (
                  <span className="muted-text">已确认</span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
