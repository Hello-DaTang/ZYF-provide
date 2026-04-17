import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { createWorkOrder, fetchAlerts, fetchDevices, sendChat } from '../lib/api'
import { runAssistantConversation, summarizeToolResult } from '../lib/chat'
import type {
  ChatApiMessage,
  ChatBubble,
  ChatEntry,
  ToolActivity,
  WorkOrderDraft,
} from '../lib/types'

interface AssistantSidebarProps {
  isOpen: boolean
  onSelectDevice: (deviceId: string) => void
}

const welcomeMessage: ChatBubble = {
  id: 'welcome-message',
  kind: 'message',
  role: 'assistant',
  content:
    '你好，我可以帮你查询设备、查看告警、创建维修工单。试试提问：`B3 栋有哪些故障设备？`',
}

function makeBubble(role: ChatBubble['role'], content: string): ChatBubble {
  return {
    id: `${role}-${crypto.randomUUID()}`,
    kind: 'message',
    role,
    content,
  }
}

function pickLinkedDeviceId(result: unknown) {
  if (Array.isArray(result)) {
    const firstResult = result[0] as
      | {
          deviceId?: string
          id?: string
        }
      | undefined
    return firstResult?.deviceId ?? firstResult?.id
  }

  if (result && typeof result === 'object') {
    const objectResult = result as {
      deviceId?: string
      id?: string
    }
    return objectResult.deviceId ?? objectResult.id
  }

  return undefined
}

function upsertToolEntry(
  currentEntries: ChatEntry[],
  nextEntry: ToolActivity,
): ChatEntry[] {
  const index = currentEntries.findIndex(
    (entry) => entry.kind === 'tool' && entry.id === nextEntry.id,
  )

  if (index === -1) {
    return [...currentEntries, nextEntry]
  }

  const updatedEntries = [...currentEntries]
  updatedEntries[index] = nextEntry
  return updatedEntries
}

export function AssistantSidebar({
  isOpen,
  onSelectDevice,
}: AssistantSidebarProps) {
  const [entries, setEntries] = useState<ChatEntry[]>([welcomeMessage])
  const [apiMessages, setApiMessages] = useState<ChatApiMessage[]>([])
  const [input, setInput] = useState('')
  const [isRunning, setIsRunning] = useState(false)
  const queryClient = useQueryClient()

  const placeholder = useMemo(
    () => (isRunning ? 'AI 正在处理，请稍候...' : '请输入问题，例如：B3 栋有哪些故障设备？'),
    [isRunning],
  )

  const executeTool = async (
    toolName: string,
    args: Record<string, unknown>,
  ): Promise<unknown> => {
    if (toolName === 'query_devices') {
      return fetchDevices({
        buildingId: typeof args.buildingId === 'string' ? args.buildingId : undefined,
        status: typeof args.status === 'string' ? args.status : undefined,
        type: typeof args.type === 'string' ? args.type : undefined,
      })
    }

    if (toolName === 'query_alerts') {
      return fetchAlerts({
        buildingId: typeof args.buildingId === 'string' ? args.buildingId : undefined,
        level: typeof args.level === 'string' ? args.level : undefined,
      })
    }

    if (toolName === 'create_work_order') {
      const payload: WorkOrderDraft = {
        title: typeof args.title === 'string' ? args.title.trim() : '',
        description:
          typeof args.description === 'string' ? args.description.trim() : '',
        deviceId: typeof args.deviceId === 'string' ? args.deviceId.trim() : '',
        priority:
          args.priority === 'high' || args.priority === 'low' ? args.priority : 'medium',
      }

      if (!payload.title || !payload.deviceId) {
        throw new Error('AI 提供的工单参数不完整，缺少标题或设备 ID')
      }

      const result = await createWorkOrder(payload)
      await queryClient.invalidateQueries({ queryKey: ['workOrders'] })
      return result
    }

    throw new Error(`未支持的工具：${toolName}`)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const message = input.trim()
    if (!message || isRunning) {
      return
    }

    const nextMessages: ChatApiMessage[] = [...apiMessages, { role: 'user', content: message }]
    setEntries((currentEntries) => [...currentEntries, makeBubble('user', message)])
    setApiMessages(nextMessages)
    setInput('')
    setIsRunning(true)

    try {
      const conversation = await runAssistantConversation(
        nextMessages,
        {
          sendChat,
          executeTool: (call, args) => executeTool(call.function.name, args),
        },
        (context) => {
          const linkedDeviceId = pickLinkedDeviceId(context.result)
          const toolEntry: ToolActivity = {
            id: context.call.id,
            kind: 'tool',
            name: context.call.function.name,
            args: context.args,
            state: context.state,
            summary: context.result
              ? summarizeToolResult(context.call.function.name, context.result)
              : undefined,
            error: context.error,
            linkedDeviceId,
          }

          setEntries((currentEntries) => upsertToolEntry(currentEntries, toolEntry))
        },
      )

      setApiMessages(conversation.messages)

      if (conversation.response.content) {
        setEntries((currentEntries) => [
          ...currentEntries,
          makeBubble('assistant', conversation.response.content ?? ''),
        ])
      }
    } catch (error) {
      setEntries((currentEntries) => [
        ...currentEntries,
        makeBubble(
          'assistant',
          error instanceof Error
            ? `抱歉，AI 助手暂时不可用：${error.message}`
            : '抱歉，AI 助手暂时不可用，请稍后重试。',
        ),
      ])
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <aside className={isOpen ? 'assistant-sidebar is-open' : 'assistant-sidebar'}>
      <div className="assistant-sidebar__header">
        <div>
          <span className="eyebrow">AI Maintenance Assistant</span>
          <h3>工单助手</h3>
        </div>
      </div>

      <div className="assistant-feed">
        {entries.map((entry) =>
          entry.kind === 'message' ? (
            <article
              key={entry.id}
              className={
                entry.role === 'user' ? 'chat-bubble is-user' : 'chat-bubble is-assistant'
              }
            >
              <p>{entry.content}</p>
            </article>
          ) : (
            <article
              key={entry.id}
              className={
                entry.state === 'error'
                  ? 'tool-card is-error'
                  : entry.state === 'success'
                    ? 'tool-card is-success'
                    : 'tool-card'
              }
            >
              <div className="tool-card__header">
                <strong>{entry.name}</strong>
                <span>
                  {entry.state === 'running'
                    ? '执行中'
                    : entry.state === 'success'
                      ? '已完成'
                      : '失败'}
                </span>
              </div>
              <pre>{JSON.stringify(entry.args, null, 2)}</pre>
              {entry.summary ? <p>{entry.summary}</p> : null}
              {entry.error ? <p>{entry.error}</p> : null}
              {entry.linkedDeviceId ? (
                <button
                  className="ghost-button"
                  onClick={() => onSelectDevice(entry.linkedDeviceId!)}
                  type="button"
                >
                  查看关联设备
                </button>
              ) : null}
            </article>
          ),
        )}
      </div>

      <form className="assistant-composer" onSubmit={handleSubmit}>
        <textarea
          onChange={(event) => setInput(event.target.value)}
          placeholder={placeholder}
          rows={3}
          value={input}
        />
        <button className="primary-button" disabled={isRunning || !input.trim()} type="submit">
          {isRunning ? '处理中...' : '发送'}
        </button>
      </form>
    </aside>
  )
}
