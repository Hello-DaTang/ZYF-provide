import { useState } from 'react'
import type { Dispatch, FormEvent, SetStateAction } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createWorkOrder } from '../lib/api'
import type { Device, WorkOrderDraft, WorkOrderPriority } from '../lib/types'

interface WorkOrderFormModalProps {
  devices: Device[]
  draft: WorkOrderDraft | null
  isOpen: boolean
  onClose: () => void
  onDraftChange: Dispatch<SetStateAction<WorkOrderDraft | null>>
}

const priorityOptions: Array<{ label: string; value: WorkOrderPriority }> = [
  { label: '高优先级', value: 'high' },
  { label: '中优先级', value: 'medium' },
  { label: '低优先级', value: 'low' },
]

export function WorkOrderFormModal({
  devices,
  draft,
  isOpen,
  onClose,
  onDraftChange,
}: WorkOrderFormModalProps) {
  const queryClient = useQueryClient()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: createWorkOrder,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['workOrders'] })
      onClose()
    },
  })

  if (!isOpen || !draft) {
    return null
  }

  const updateDraft = <Key extends keyof WorkOrderDraft>(
    key: Key,
    value: WorkOrderDraft[Key],
  ) => {
    onDraftChange((currentDraft) =>
      currentDraft ? { ...currentDraft, [key]: value } : currentDraft,
    )
    setSubmitError(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitError(null)

    if (!draft.title.trim()) {
      setSubmitError('请填写工单标题')
      return
    }

    if (!draft.description.trim()) {
      setSubmitError('请填写问题描述')
      return
    }

    if (!draft.deviceId) {
      setSubmitError('请选择关联设备')
      return
    }

    try {
      await createMutation.mutateAsync({
        ...draft,
        title: draft.title.trim(),
        description: draft.description.trim(),
      })
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : '工单创建失败')
    }
  }

  return (
    <div className="modal-layer" role="presentation">
      <button className="modal-backdrop" onClick={onClose} type="button" />
      <div className="modal-card">
        <div className="section-card__header">
          <div>
            <span className="eyebrow">Create Work Order</span>
            <h3>创建维修工单</h3>
          </div>
          <button className="icon-button" onClick={onClose} type="button">
            关闭
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>标题</span>
            <input
              onChange={(event) => updateDraft('title', event.target.value)}
              placeholder="例如：B3 空调压缩机排障"
              value={draft.title}
            />
          </label>

          <label className="form-field">
            <span>描述</span>
            <textarea
              onChange={(event) => updateDraft('description', event.target.value)}
              placeholder="补充故障现象、影响范围和现场情况"
              rows={4}
              value={draft.description}
            />
          </label>

          <label className="form-field">
            <span>关联设备</span>
            <select
              onChange={(event) => updateDraft('deviceId', event.target.value)}
              value={draft.deviceId}
            >
              <option value="">请选择设备</option>
              {devices.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.name} · {device.buildingId}-{device.floor}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="priority-group">
            <legend>优先级</legend>
            <div className="priority-options">
              {priorityOptions.map((option) => (
                <label key={option.value} className="radio-option">
                  <input
                    checked={draft.priority === option.value}
                    name="priority"
                    onChange={() => updateDraft('priority', option.value)}
                    type="radio"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {submitError ? <div className="inline-error">{submitError}</div> : null}

          <div className="modal-actions">
            <button className="ghost-button" onClick={onClose} type="button">
              取消
            </button>
            <button className="primary-button" disabled={createMutation.isPending} type="submit">
              {createMutation.isPending ? '提交中...' : '提交工单'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
