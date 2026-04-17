import type {
  ChatApiMessage,
  ChatAssistantResponse,
  ChatToolCall,
  Device,
  WorkOrder,
} from './types'

export interface ToolExecutionContext {
  call: ChatToolCall
  args: Record<string, unknown>
  result?: unknown
  error?: string
  state: 'running' | 'success' | 'error'
}

export interface AssistantConversationServices {
  sendChat: (messages: ChatApiMessage[]) => Promise<ChatAssistantResponse>
  executeTool: (
    call: ChatToolCall,
    args: Record<string, unknown>,
  ) => Promise<unknown>
}

function toErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }
  return '未知错误'
}

export function parseToolArguments(rawArguments: string) {
  try {
    const parsed = JSON.parse(rawArguments) as Record<string, unknown>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function summarizeToolResult(toolName: string, result: unknown) {
  if (Array.isArray(result)) {
    return `返回 ${result.length} 条记录`
  }

  if (toolName === 'create_work_order' && result && typeof result === 'object') {
    const workOrder = result as WorkOrder
    return `已创建工单 ${workOrder.id}`
  }

  if (toolName === 'query_devices' && result && typeof result === 'object') {
    const device = result as Device
    return `返回设备 ${device.name}`
  }

  if (result && typeof result === 'object') {
    return '返回 1 条对象结果'
  }

  return '工具执行完成'
}

export async function runAssistantConversation(
  messages: ChatApiMessage[],
  services: AssistantConversationServices,
  onToolUpdate?: (context: ToolExecutionContext) => void,
) {
  let currentMessages = [...messages]

  for (let round = 0; round < 5; round += 1) {
    const assistantResponse = await services.sendChat(currentMessages)
    currentMessages = [...currentMessages, assistantResponse]

    if (!assistantResponse.tool_calls?.length) {
      return {
        messages: currentMessages,
        response: assistantResponse,
      }
    }

    for (const call of assistantResponse.tool_calls) {
      const args = parseToolArguments(call.function.arguments)
      onToolUpdate?.({
        call,
        args,
        state: 'running',
      })

      try {
        const result = await services.executeTool(call, args)

        onToolUpdate?.({
          call,
          args,
          result,
          state: 'success',
        })

        currentMessages = [
          ...currentMessages,
          {
            role: 'tool',
            tool_call_id: call.id,
            content: JSON.stringify(result),
          },
        ]
      } catch (error) {
        const message = `抱歉，这次工具调用失败了：${toErrorMessage(error)}。请重试或换一种描述。`
        const errorResponse: ChatAssistantResponse = {
          role: 'assistant',
          content: message,
        }

        onToolUpdate?.({
          call,
          args,
          error: toErrorMessage(error),
          state: 'error',
        })

        currentMessages = [...currentMessages, errorResponse]

        return {
          messages: currentMessages,
          response: errorResponse,
        }
      }
    }
  }

  const fallbackResponse: ChatAssistantResponse = {
    role: 'assistant',
    content: '抱歉，这次对话触发的工具轮次过多，请重新发起一次请求。',
  }

  currentMessages = [...currentMessages, fallbackResponse]

  return {
    messages: currentMessages,
    response: fallbackResponse,
  }
}
