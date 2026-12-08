import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GalleryBrowser } from '../features/gallery/GalleryBrowser.tsx'
import {
  GALLERY_DELETE_CONFIRM,
  GALLERY_EMPTY,
  GALLERY_NO_MATCH,
  GALLERY_SAVE_ERROR,
  GALLERY_UNSUPPORTED_FILE,
} from '../features/gallery/messages.ts'
import {
  createMemoryGalleryRepository,
  type GalleryRepository,
} from '../services/galleryRepository.ts'
import type { GalleryImageRecord } from '../types/gallery.ts'

function record(
  patch: Partial<GalleryImageRecord> & Pick<GalleryImageRecord, 'id' | 'name'>,
): GalleryImageRecord {
  return {
    category: 'character',
    imageBlob: new Blob(['pixels'], { type: 'image/png' }),
    originalFileName: `${patch.name}.png`,
    mimeType: 'image/png',
    width: 12,
    height: 12,
    fileSize: 6,
    memo: '',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...patch,
  }
}

function pngFile(name: string, bytes = [1, 2, 3, 4]) {
  return new File([new Uint8Array(bytes)], name, { type: 'image/png' })
}

describe('gallery browser', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async (blob: Blob) => {
        const name = blob instanceof File ? blob.name : ''
        return {
          width: name.startsWith('wide') ? 640 : 1254,
          height: name.startsWith('wide') ? 180 : 1254,
          close() {},
        }
      }),
    )
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:preview')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('shows the empty gallery and the shared category filters', async () => {
    render(<GalleryBrowser repository={createMemoryGalleryRepository()} />)

    expect(await screen.findByText(GALLERY_EMPTY)).toBeInTheDocument()
    expect(screen.getByText('이미지 0개')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '전체' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: '캐릭터' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '기타' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: '정렬' })).toHaveValue('newest')
  })

  it('registers a previewed image and keeps the original file', async () => {
    const repository = createMemoryGalleryRepository()
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(
      '11111111-1111-4111-8111-111111111111',
    )
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-05-01T01:02:03.000Z'))
    render(<GalleryBrowser repository={repository} />)
    await screen.findByText(GALLERY_EMPTY)

    fireEvent.click(screen.getByRole('button', { name: '이미지 등록' }))
    const form = within(screen.getByRole('dialog'))
    expect(form.getByRole('button', { name: '저장' })).toBeDisabled()
    fireEvent.change(form.getByRole('textbox', { name: '이미지 이름' }), {
      target: { value: '   ' },
    })
    expect(form.getByRole('button', { name: '저장' })).toBeDisabled()
    fireEvent.change(form.getByRole('textbox', { name: '이미지 이름' }), {
      target: { value: ' 인간 검사 ' },
    })
    fireEvent.change(form.getByRole('combobox', { name: '카테고리' }), {
      target: { value: 'equipment' },
    })
    fireEvent.change(form.getByRole('textbox', { name: '메모' }), {
      target: { value: '검은 선화' },
    })

    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    const file = pngFile('knight.png')
    fireEvent.change(input, { target: { files: [file] } })
    expect(await screen.findByText(/1254 × 1254/)).toBeInTheDocument()
    await waitFor(() => {
      expect(document.querySelector('.gallery-preview img')).toHaveAttribute(
        'src',
        'blob:preview',
      )
    })

    fireEvent.click(form.getByRole('button', { name: '저장' }))

    expect(
      await screen.findByRole('button', { name: '인간 검사 장비' }),
    ).toBeInTheDocument()
    expect(screen.getByText('이미지 1개')).toBeInTheDocument()
    const saved = await repository.list()
    expect(saved[0]).toMatchObject({
      id: '11111111-1111-4111-8111-111111111111',
      name: '인간 검사',
      category: 'equipment',
      memo: '검은 선화',
      width: 1254,
      height: 1254,
      fileSize: 4,
      originalFileName: 'knight.png',
      mimeType: 'image/png',
      createdAt: '2026-05-01T01:02:03.000Z',
      updatedAt: '2026-05-01T01:02:03.000Z',
    })
    expect(saved[0]?.imageBlob).toBe(file)
    vi.useRealTimers()
  })

  it('blocks an unsupported file', async () => {
    render(<GalleryBrowser repository={createMemoryGalleryRepository()} />)
    await screen.findByText(GALLERY_EMPTY)
    fireEvent.click(screen.getByRole('button', { name: '이미지 등록' }))
    const form = within(screen.getByRole('dialog'))
    fireEvent.change(form.getByRole('textbox', { name: '이미지 이름' }), {
      target: { value: '고블린' },
    })
    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    fireEvent.change(input, {
      target: {
        files: [new File(['gif'], 'monster.gif', { type: 'image/gif' })],
      },
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      GALLERY_UNSUPPORTED_FILE,
    )
    expect(form.getByRole('button', { name: '저장' })).toBeDisabled()
  })

  it('filters, searches, and sorts the cards', async () => {
    const repository = createMemoryGalleryRepository([
      record({
        id: 'old',
        name: 'Goblin',
        category: 'monster',
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
      record({
        id: 'new',
        name: '기사',
        category: 'character',
        createdAt: '2026-03-01T00:00:00.000Z',
      }),
      record({
        id: 'mid',
        name: '눈 마을',
        category: 'village',
        createdAt: '2026-02-01T00:00:00.000Z',
      }),
    ])
    render(<GalleryBrowser repository={repository} />)

    const cards = () =>
      screen
        .getAllByRole('button')
        .filter((button) => button.className.includes('gallery-card'))

    await waitFor(() => expect(cards()).toHaveLength(3))
    expect(cards().map((card) => card.textContent)).toEqual([
      '기사캐릭터',
      '눈 마을마을',
      'Goblin몬스터',
    ])

    fireEvent.click(screen.getByRole('button', { name: '마을' }))
    expect(cards().map((card) => card.textContent)).toEqual(['눈 마을마을'])
    expect(screen.getByText('이미지 1개')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '전체' }))
    fireEvent.change(screen.getByRole('textbox', { name: '이미지 이름' }), {
      target: { value: 'GOB' },
    })
    expect(cards().map((card) => card.textContent)).toEqual(['Goblin몬스터'])

    fireEvent.change(screen.getByRole('textbox', { name: '이미지 이름' }), {
      target: { value: '없는이름' },
    })
    expect(screen.getByText(GALLERY_NO_MATCH)).toBeInTheDocument()
    expect(screen.queryByText(GALLERY_EMPTY)).not.toBeInTheDocument()

    fireEvent.change(screen.getByRole('textbox', { name: '이미지 이름' }), {
      target: { value: '' },
    })
    fireEvent.change(screen.getByRole('combobox', { name: '정렬' }), {
      target: { value: 'name' },
    })
    expect(cards()[0]?.textContent).toBe('기사캐릭터')
  })

  it('shows details, edits metadata, replaces the file, and keeps the id', async () => {
    const repository = createMemoryGalleryRepository([
      record({
        id: 'same-id',
        name: '기사',
        memo: '처음',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    ])
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-06-02T00:00:00.000Z'))
    render(<GalleryBrowser repository={repository} />)

    fireEvent.click(await screen.findByRole('button', { name: '기사 캐릭터' }))
    expect(screen.getByRole('dialog')).toHaveTextContent('12 × 12')
    expect(screen.getByText('처음')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '수정' }))
    const form = within(screen.getByRole('dialog'))
    fireEvent.change(form.getByRole('textbox', { name: '이미지 이름' }), {
      target: { value: '수정된 기사' },
    })
    fireEvent.change(form.getByRole('combobox', { name: '카테고리' }), {
      target: { value: 'field' },
    })
    const replacement = pngFile('wide-field.png', [9, 9, 9, 9, 9])
    fireEvent.change(
      document.querySelector('input[type="file"]') as HTMLInputElement,
      {
        target: { files: [replacement] },
      },
    )
    expect(await form.findByText(/640 × 180/)).toBeInTheDocument()
    fireEvent.click(form.getByRole('button', { name: '저장' }))

    expect(
      await screen.findByRole('button', { name: '수정된 기사 필드' }),
    ).toBeInTheDocument()
    const saved = await repository.list()
    expect(saved[0]).toMatchObject({
      id: 'same-id',
      name: '수정된 기사',
      category: 'field',
      width: 640,
      height: 180,
      fileSize: 5,
      originalFileName: 'wide-field.png',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-06-02T00:00:00.000Z',
    })
    expect(saved[0]?.imageBlob).toBe(replacement)
    vi.useRealTimers()
  })

  it('deletes only after confirmation and downloads the stored file name', async () => {
    const repository = createMemoryGalleryRepository([
      record({ id: 'gone', name: '방패', originalFileName: 'shield.png' }),
    ])
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false)
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function click(this: HTMLAnchorElement) {
        expect(this.download).toBe('shield.png')
      })
    render(<GalleryBrowser repository={repository} />)

    fireEvent.click(await screen.findByRole('button', { name: '방패 캐릭터' }))
    fireEvent.click(screen.getByRole('button', { name: '다운로드' }))
    expect(click).toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: '삭제' }))
    expect(confirmSpy).toHaveBeenCalledWith(GALLERY_DELETE_CONFIRM)
    expect(await repository.list()).toHaveLength(1)

    confirmSpy.mockReturnValue(true)
    fireEvent.click(screen.getByRole('button', { name: '삭제' }))
    expect(await screen.findByText(GALLERY_EMPTY)).toBeInTheDocument()
    expect(await repository.list()).toEqual([])
  })

  it('tells the user when saving fails', async () => {
    const repository: GalleryRepository = {
      async list() {
        return []
      },
      async save() {
        throw new DOMException('quota', 'QuotaExceededError')
      },
      async remove() {},
    }
    render(<GalleryBrowser repository={repository} />)
    await screen.findByText(GALLERY_EMPTY)
    fireEvent.click(screen.getByRole('button', { name: '이미지 등록' }))
    const form = within(screen.getByRole('dialog'))
    fireEvent.change(form.getByRole('textbox', { name: '이미지 이름' }), {
      target: { value: '실패' },
    })
    fireEvent.change(
      document.querySelector('input[type="file"]') as HTMLInputElement,
      {
        target: { files: [pngFile('hero.png')] },
      },
    )
    await form.findByText(/1254 × 1254/)
    fireEvent.click(form.getByRole('button', { name: '저장' }))

    expect(await screen.findByText(GALLERY_SAVE_ERROR)).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
