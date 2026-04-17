import { describe, expect, it, vi } from 'vitest'
import { runAssistantConversation } from './chat'
import type { ChatToolCall } from './types'

describe('runAssistantConversation', () => {
  it('executes a tool call and returns the final assistant response', async () => {
    const toolCall: ChatToolCall = {
      id: 'call_001',
      type: 'function',
      function: {
        name: 'query_devices',
        arguments: '{"buildingId":"B3","status":"fault"}',
      },
    }

    const sendChat = vi
      .fn()
      .mockResolvedValueOnce({
        role: 'assistant',
        content: null,
        tool_calls: [toolCall],
      })
      .mockResolvedValueOnce({
        role: 'assistant',
        content: 'B3 栋当前有 1 台故障设备。',
      })

    const executeTool = vi
      .fn()
      .mockResolvedValue([{ id: 'hvac_008', name: '空调_008', status: 'fault' }])

    const updates: Array<{ state: string }> = []

    const result = await runAssistantConversation(
      [{ role: 'user', content: 'B3 栋有哪些故障设备？' }],
      { sendChat, executeTool },
      (context) => {
        updates.push({ state: context.state })
      },
    )

    expect(sendChat).toHaveBeenCalledTimes(2)
    expect(executeTool).toHaveBeenCalledWith(toolCall, {
      buildingId: 'B3',
      status: 'fault',
    })
    expect(updates.map((update) => update.state)).toEqual(['running', 'success'])
    expect(result.response.content).toContain('1 台故障设备')
    expect(result.messages).toContainEqual({
      role: 'tool',
      tool_call_id: 'call_001',
      content: '[{"id":"hvac_008","name":"空调_008","status":"fault"}]',
    })
  })

  it('returns a friendly assistant message when tool execution fails', async () => {
    const sendChat = vi.fn().mockResolvedValue({
      role: 'assistant',
      content: null,
      tool_calls: [
        {
          id: 'call_002',
          type: 'function',
          function: {
            name: 'create_work_order',
            arguments: '{"title":"新工单","deviceId":"hvac_008"}',
          },
        },
      ],
    })

    const executeTool = vi.fn().mockRejectedValue(new Error('网络异常'))

    const result = await runAssistantConversation(
      [{ role: 'user', content: '帮我创建工单' }],
      { sendChat, executeTool },
    )

    expect(result.response.content).toContain('工具调用失败')
    expect(result.response.content).toContain('网络异常')
  })
})
