import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DeviceAlertPanel } from './DeviceAlertPanel'

const buildResponse = (payload: unknown) =>
  Promise.resolve({
    ok: true,
    json: async () => payload,
  } as Response)

describe('DeviceAlertPanel', () => {
  it('refetches alerts when the building changes', async () => {
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() =>
        buildResponse([
          {
            id: 'alt_001',
            deviceId: 'elevator_002',
            deviceName: '电梯_002',
            buildingId: 'B1',
            level: 'warning',
            message: 'B1 门故障',
            timestamp: '2026-04-15T14:30:00Z',
            acknowledged: false,
          },
        ]),
      )
      .mockImplementationOnce(() =>
        buildResponse([
          {
            id: 'alt_002',
            deviceId: 'hvac_008',
            deviceName: '空调_008',
            buildingId: 'B3',
            level: 'critical',
            message: 'B3 压缩机故障',
            timestamp: '2026-04-15T08:45:00Z',
            acknowledged: false,
          },
        ]),
      )

    vi.stubGlobal('fetch', fetchMock)

    const { rerender } = render(<DeviceAlertPanel buildingId="B1" />)

    await screen.findByText('B1 门故障')
    rerender(<DeviceAlertPanel buildingId="B3" />)

    await screen.findByText('B3 压缩机故障')

    expect(fetchMock).toHaveBeenNthCalledWith(1, '/api/alerts?buildingId=B1')
    expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/alerts?buildingId=B3')
  })

  it('updates the acknowledged state after confirming an alert', async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      if (typeof input === 'string' && input.startsWith('/api/alerts?')) {
        return buildResponse([
          {
            id: 'alt_003',
            deviceId: 'pump_003',
            deviceName: '水泵_003',
            buildingId: 'B3',
            level: 'warning',
            message: '水泵过流告警',
            timestamp: '2026-04-15T07:30:00Z',
            acknowledged: false,
          },
        ])
      }

      if (
        typeof input === 'string' &&
        input === '/api/alerts/alt_003/ack' &&
        init?.method === 'POST'
      ) {
        return buildResponse({ id: 'alt_003', acknowledged: true })
      }

      return buildResponse([])
    })

    vi.stubGlobal('fetch', fetchMock)

    render(<DeviceAlertPanel buildingId="B3" />)

    await screen.findByText('水泵过流告警')
    await userEvent.click(screen.getByRole('button', { name: '确认' }))

    await waitFor(() => {
      expect(screen.getByText('已确认')).toBeInTheDocument()
    })

    expect(fetchMock).toHaveBeenCalledWith('/api/alerts/alt_003/ack', {
      method: 'POST',
    })
  })
})
