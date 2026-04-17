import type { Building, DeviceStatusFilter } from '../lib/types'

type ViewMode = 'dashboard' | 'workOrders'

interface SidebarProps {
  activeBuildingId: string
  buildings: Building[]
  loading: boolean
  selectedStatus: DeviceStatusFilter
  viewMode: ViewMode
  onSelectBuilding: (buildingId: string) => void
  onSelectStatus: (status: DeviceStatusFilter) => void
}

const statusOptions: Array<{ label: string; value: DeviceStatusFilter }> = [
  { label: '全部', value: 'all' },
  { label: '正常', value: 'normal' },
  { label: '告警', value: 'warning' },
  { label: '故障', value: 'fault' },
  { label: '离线', value: 'offline' },
]

export function Sidebar({
  activeBuildingId,
  buildings,
  loading,
  selectedStatus,
  viewMode,
  onSelectBuilding,
  onSelectStatus,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <section className="sidebar-card">
        <div className="sidebar-card__header">
          <span className="eyebrow">Buildings</span>
          <h3>楼栋切换</h3>
        </div>

        {loading ? (
          <div className="panel-placeholder">楼栋数据加载中...</div>
        ) : (
          <div className="building-list">
            {buildings.map((building) => (
              <button
                key={building.id}
                className={
                  building.id === activeBuildingId
                    ? 'building-button is-active'
                    : 'building-button'
                }
                onClick={() => onSelectBuilding(building.id)}
                type="button"
              >
                <span>{building.name}</span>
                <small>{building.deviceCount} 台设备</small>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="sidebar-card">
        <div className="sidebar-card__header">
          <span className="eyebrow">Status Filter</span>
          <h3>设备状态</h3>
        </div>

        {viewMode === 'dashboard' ? (
          <div className="status-filter-list" role="radiogroup" aria-label="设备状态过滤">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                className={
                  option.value === selectedStatus
                    ? 'filter-chip is-active'
                    : 'filter-chip'
                }
                onClick={() => onSelectStatus(option.value)}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="panel-placeholder">
            工单页保留楼栋上下文，状态筛选在页面主区域内操作。
          </div>
        )}
      </section>
    </aside>
  )
}
