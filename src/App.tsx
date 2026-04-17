import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import './index.css'
import { AssistantSidebar } from './components/AssistantSidebar'
import { DashboardView } from './components/DashboardView'
import { Sidebar } from './components/Sidebar'
import { WorkOrdersView } from './components/WorkOrdersView'
import { WorkOrderFormModal } from './components/WorkOrderFormModal'
import { fetchBuildings, fetchDevices } from './lib/api'
import {
  DEFAULT_BUILDING_ID,
  DEVICE_TYPE_OPTIONS,
  filterDevices,
  getBuildingLabel,
} from './lib/domain'
import type {
  Device,
  DeviceStatusFilter,
  DeviceTypeFilter,
  WorkOrderDraft,
} from './lib/types'

type ViewMode = 'dashboard' | 'workOrders'

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard')
  const [activeBuildingId, setActiveBuildingId] = useState(DEFAULT_BUILDING_ID)
  const [deviceStatusFilter, setDeviceStatusFilter] =
    useState<DeviceStatusFilter>('all')
  const [deviceTypeFilter, setDeviceTypeFilter] =
    useState<DeviceTypeFilter>('all')
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [formSession, setFormSession] = useState(0)
  const [workOrderDraft, setWorkOrderDraft] = useState<WorkOrderDraft | null>(
    null,
  )

  const buildingsQuery = useQuery({
    queryKey: ['buildings'],
    queryFn: fetchBuildings,
  })

  const resolvedBuildingId = useMemo(() => {
    if (!buildingsQuery.data?.length) {
      return activeBuildingId
    }

    const hasActiveBuilding = buildingsQuery.data.some(
      (building) => building.id === activeBuildingId,
    )

    return hasActiveBuilding
      ? activeBuildingId
      : buildingsQuery.data[0]?.id ?? DEFAULT_BUILDING_ID
  }, [activeBuildingId, buildingsQuery.data])

  const buildingDevicesQuery = useQuery({
    queryKey: ['devices', 'building', resolvedBuildingId],
    queryFn: () => fetchDevices({ buildingId: resolvedBuildingId }),
    enabled: Boolean(resolvedBuildingId),
  })

  const allDevicesQuery = useQuery({
    queryKey: ['devices', 'all'],
    queryFn: () => fetchDevices({}),
  })

  const filteredDevices = useMemo(
    () =>
      filterDevices(buildingDevicesQuery.data ?? [], {
        status: deviceStatusFilter,
        type: deviceTypeFilter,
      }),
    [buildingDevicesQuery.data, deviceStatusFilter, deviceTypeFilter],
  )

  const activeBuilding = buildingsQuery.data?.find(
    (building) => building.id === resolvedBuildingId,
  )

  const openWorkOrderForm = (device?: Device) => {
    setFormSession((current) => current + 1)
    setWorkOrderDraft({
      deviceId: device?.id ?? '',
      title: device ? `${getBuildingLabel(device.buildingId)}${device.name}维修` : '',
      description: device
        ? `${getBuildingLabel(device.buildingId)}${device.floor}层${device.name}需要现场排查。`
        : '',
      priority:
        device?.status === 'fault'
          ? 'high'
          : device?.status === 'warning'
            ? 'medium'
            : 'low',
    })
    setViewMode('workOrders')
  }

  const handleSelectBuilding = (buildingId: string) => {
    setActiveBuildingId(buildingId)
    setSelectedDeviceId(null)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <span className="brand-kicker">Smart Space Ops</span>
          <div>
            <h1>星汇智慧空间运维中枢</h1>
            <p>设备监控、工单流转与 AI 助手联动工作台</p>
          </div>
        </div>
        <nav className="topnav" aria-label="主导航">
          <button
            className={viewMode === 'dashboard' ? 'nav-pill is-active' : 'nav-pill'}
            onClick={() => setViewMode('dashboard')}
            type="button"
          >
            设备看板
          </button>
          <button
            className={viewMode === 'workOrders' ? 'nav-pill is-active' : 'nav-pill'}
            onClick={() => setViewMode('workOrders')}
            type="button"
          >
            工单管理
          </button>
        </nav>
        <div className="profile-chip">
          <span className="profile-dot" />
          运维值班
        </div>
      </header>

      <div className="workspace">
        <Sidebar
          activeBuildingId={resolvedBuildingId}
          buildings={buildingsQuery.data ?? []}
          loading={buildingsQuery.isLoading}
          selectedStatus={deviceStatusFilter}
          viewMode={viewMode}
          onSelectBuilding={handleSelectBuilding}
          onSelectStatus={setDeviceStatusFilter}
        />

        <main className="main-panel">
          <section className="view-header">
            <div>
              <span className="eyebrow">
                {viewMode === 'dashboard' ? 'Live Fleet View' : 'Work Order Control'}
              </span>
              <h2>
                {viewMode === 'dashboard'
                  ? `${activeBuilding?.name ?? activeBuildingId} 设备态势`
                  : '维修工单调度'}
              </h2>
            </div>

            {viewMode === 'dashboard' ? (
              <div className="toolbar">
                <label className="toolbar-field">
                  <span>设备类型</span>
                  <select
                    value={deviceTypeFilter}
                    onChange={(event) =>
                      setDeviceTypeFilter(event.target.value as DeviceTypeFilter)
                    }
                  >
                    {DEVICE_TYPE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ) : null}
          </section>

          {viewMode === 'dashboard' ? (
            <DashboardView
              activeBuildingId={resolvedBuildingId}
              allDevices={buildingDevicesQuery.data ?? []}
              devices={filteredDevices}
              devicesLoading={buildingDevicesQuery.isLoading}
              devicesError={buildingDevicesQuery.error}
              selectedDeviceId={selectedDeviceId}
              onCreateWorkOrder={openWorkOrderForm}
              onSelectDevice={setSelectedDeviceId}
            />
          ) : (
            <WorkOrdersView
              devices={allDevicesQuery.data ?? []}
              onCreateWorkOrder={() => openWorkOrderForm()}
              onCreateWorkOrderForDevice={(deviceId) => {
                const device = allDevicesQuery.data?.find(
                  (currentDevice) => currentDevice.id === deviceId,
                )
                openWorkOrderForm(device)
              }}
            />
          )}
        </main>

        <AssistantSidebar
          isOpen={assistantOpen}
          onSelectDevice={(deviceId) => {
            setViewMode('dashboard')
            setSelectedDeviceId(deviceId)

            const device = allDevicesQuery.data?.find(
              (currentDevice) => currentDevice.id === deviceId,
            )
            if (device?.buildingId && device.buildingId !== resolvedBuildingId) {
              setActiveBuildingId(device.buildingId)
            }
          }}
        />
      </div>

      <button
        aria-expanded={assistantOpen}
        className={assistantOpen ? 'assistant-toggle is-open' : 'assistant-toggle'}
        onClick={() => setAssistantOpen((current) => !current)}
        type="button"
      >
        <span>{assistantOpen ? '收起 AI 助手' : '展开 AI 助手'}</span>
      </button>

      <WorkOrderFormModal
        key={`work-order-form-${formSession}`}
        devices={allDevicesQuery.data ?? []}
        draft={workOrderDraft}
        isOpen={Boolean(workOrderDraft)}
        onClose={() => setWorkOrderDraft(null)}
        onDraftChange={setWorkOrderDraft}
      />
    </div>
  )
}

export default App
