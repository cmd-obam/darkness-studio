import { afterEach, describe, expect, it, vi } from 'vitest'
import { copyText } from '../utils/copyText.ts'

const text = '첫째 줄\n\n둘째 줄 {{그대로}}'

afterEach(() => {
  vi.restoreAllMocks()
  Reflect.deleteProperty(document, 'execCommand')
})

describe('copyText', () => {
  it('copies the full text with the Clipboard API', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    await expect(copyText(text)).resolves.toBe(true)
    expect(writeText).toHaveBeenCalledWith(text)
  })

  it('uses a textarea fallback when the Clipboard API fails', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
    })
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      writable: true,
      value: () => {
        const area = document.querySelector('textarea')
        expect(area?.value).toBe(text)
        return true
      },
    })

    await expect(copyText(text)).resolves.toBe(true)
  })

  it('reports failure when both copy methods fail', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    })
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      writable: true,
      value: () => false,
    })

    await expect(copyText(text)).resolves.toBe(false)
  })
})
