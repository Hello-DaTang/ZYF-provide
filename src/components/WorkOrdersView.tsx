import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchWorkOrders, updateWorkOrderStatus } from '../lib/api'
import {
  PRIORITY_META,
  WORK_ORDER_STATUS_META,
  formatDateTime,
  getNextWorkOrderStatus,
} from '../lib/domain'
import type { Device, WorkOrderStatusFilter } from '../lib/types'
import { StatusBadge } from './StatusBadge'

interface WorkOrdersViewProps {
  devices: Device[]
  onCreateWorkOrder: () => void
  onCreateWorkOrderForDevice: (deviceId: string) => void
}

export function WorkOrdersView({
  devices,
  onCreateWorkOrder,
  onCreateWorkOrderForDevice,
}: WorkOrdersViewProps) {
  const [statusFilter, setStatusFilter] = useState<WorkOrderStatusFilter>('all')
  const [selectedWorkOrderId, setSelectedWorkOrderId] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const workOrdersQuery = useQuery({
    queryKey: ['workOrders', statusFilter],
    queryFn: () => fetchWorkOrders(statusFilter),
  })

  const selectedWorkOrder = useMemo(
    () =>
      workOrdersQuery.data?.find(
        (workOrder) => workOrder.id === selectedWorkOrderId,
      ) ?? workOrdersQuery.data?.[0],
    [selectedWorkOrderId, workOrdersQuery.data],
  )

  const nextStatus = selectedWorkOrder
    ? getNextWorkOrderStatus(selectedWorkOrder.status)
    : null

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!selectedWorkOrder || !nextStatus) {
        throw new Error('当前工单没有可推进的下一状态')
      }
      return updateWorkOrderStatus(selectedWorkOrder.id, nextStatus)
    },
    onSuccess: async (updatedWorkOrder) => {
      setSelectedWorkOrderId(updatedWorkOrder.id)
      await queryClient.invalidateQueries({ queryKey: ['workOrders'] })
    },
  })

  return (
    <section className="workorders-grid">
      <article className="section-card">
        <div className="section-card__header">
          <div>
            <span className="eyebrow">Dispatch Queue</span>
            <h3>工单列表</h3>
          </div>
          <button className="primary-button" onClick={onCreateWorkOrder} type="button">
            创建工单
          </button>
        </div>

        <div className="toolbar">
          <label className="toolbar-field">
            <span>状态筛选</span>
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as WorkOrderStatusFilter)
              }
            >
              <option value="all">全部</option>
              <option value="pending">待派单</option>
              <option value="assigned">已派单</option>
              <option value="in_progress">处理中</option>
              <option value="completed">已完成</option>
            </select>
          </label>
        </div>

        {workOrdersQuery.isLoading ? (
          <div className="panel-placeholder">工单数据加载中...</div>
        ) : null}

        {workOrdersQuery.error ? (
          <div className="inline-error">
            {workOrdersQuery.error instanceof Error
              ? workOrdersQuery.error.message
              : '工单列表加载失败'}
          </div>
        ) : null}

        {!workOrdersQuery.isLoading &&
        !workOrdersQuery.error &&
        !workOrdersQuery.data?.length ? (
          <div className="panel-placeholder">没有匹配的工单</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>编号</th>
                  <th>标题</th>
                  <th>状态</th>
                  <th>优先级</th>
                  <th>创建时间</th>
                </tr>
              </thead>
              <tbody>
                {workOrdersQuery.data?.map((workOrder) => (
                  <tr
                    key={workOrder.id}
                    className={
                      workOrder.id === selectedWorkOrder?.id
                        ? 'is-selected-row'
                        : undefined
                    }
                    onClick={() => setSelectedWorkOrderId(workOrder.id)}
                  >
                    <td>{workOrder.id}</td>
                    <td>
                      <strong>{workOrder.title}</strong>
                    </td>
                    <td>
                      <StatusBadge tone={WORK_ORDER_STATUS_META[workOrder.status].tone}>
                        {WORK_ORDER_STATUS_META[workOrder.status].label}
                      </StatusBadge>
                    </td>
                    <td>
                      <StatusBadge tone={PRIORITY_META[workOrder.priority].tone}>
                        {PRIORITY_META[workOrder.priority].label}
                      </StatusBadge>
                    </td>
                    <td>{formatDateTime(workOrder.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>

      <article className="section-card detail-card">
        <div className="section-card__header">
          <div>
            <span className="eyebrow">Order Detail</span>
            <h3>工单详情</h3>
          </div>
        </div>

        {!selectedWorkOrder ? (
          <div className="panel-placeholder">从左侧选择一条工单查看详情</div>
        ) : (
          <>
            <div className="detail-card__summary">
              <strong>{selectedWorkOrder.id}</strong>
              <h4>{selectedWorkOrder.title}</h4>
              <p>{selectedWorkOrder.description}</p>
            </div>

            <div className="detail-metadata">
              <div>
                <span>当前状态</span>
                <StatusBadge tone={WORK_ORDER_STATUS_META[selectedWorkOrder.status].tone}>
                  {WORK_ORDER_STATUS_META[selectedWorkOrder.status].label}
                </StatusBadge>
              </div>
              <div>
                <span>优先级</span>
                <StatusBadge tone={PRIORITY_META[selectedWorkOrder.priority].tone}>
                  {PRIORITY_META[selectedWorkOrder.priority].label}
                </StatusBadge>
              </div>
              <div>
                <span>关联设备</span>
                <strong>{selectedWorkOrder.deviceName}</strong>
              </div>
              <div>
                <span>创建时间</span>
                <strong>{formatDateTime(selectedWorkOrder.createdAt)}</strong>
              </div>
            </div>

            <div className="flowline">
              {(['pending', 'assigned', 'in_progress', 'completed'] as const).map(
                (status) => (
                  <div
                    key={status}
                    className={
                      status === selectedWorkOrder.status
                        ? 'flowline-step is-active'
                        : 'flowline-step'
                    }
                  >
                    {WORK_ORDER_STATUS_META[status].label}
                  </div>
                ),
              )}
            </div>

            <div className="detail-actions">
              <button
                className="ghost-button"
                onClick={() => onCreateWorkOrderForDevice(selectedWorkOrder.deviceId)}
                type="button"
              >
                基于该设备再建工单
              </button>
              <button
                className="primary-button"
                disabled={!nextStatus || updateMutation.isPending}
                onClick={() => void updateMutation.mutateAsync()}
                type="button"
              >
                {nextStatus
                  ? `推进到${WORK_ORDER_STATUS_META[nextStatus].label}`
                  : '已到最终状态'}
              </button>
            </div>

            {updateMutation.error ? (
              <div className="inline-error">
                {updateMutation.error instanceof Error
                  ? updateMutation.error.message
                  : '状态推进失败'}
              </div>
            ) : null}

            <div className="device-reference-list">
              <span className="eyebrow">Available Devices</span>
              <div className="device-reference-list__items">
                {devices.slice(0, 6).map((device) => (
                  <span key={device.id} className="mini-chip">
                    {device.name}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}
      </article>
    </section>
  )
}
