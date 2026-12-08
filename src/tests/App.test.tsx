import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../App.tsx'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

describe('app shell', () => {
  it('opens the creator page from the index route', () => {
    renderAt('/')

    expect(
      screen.getByRole('heading', { level: 1, name: '작성' }),
    ).toBeInTheDocument()
  })

  it('shows the shared header on the creator page', () => {
    renderAt('/creator')

    expect(
      screen.getByRole('link', { name: /Darkness Studio/ }),
    ).toHaveAttribute('href', '/creator')
    expect(screen.getByRole('link', { name: '작성' })).toHaveAttribute(
      'href',
      '/creator',
    )
    expect(screen.getByRole('link', { name: '도감' })).toHaveAttribute(
      'href',
      '/gallery',
    )
  })

  it('opens the gallery page', () => {
    renderAt('/gallery')

    expect(
      screen.getByRole('heading', { level: 1, name: '도감' }),
    ).toBeInTheDocument()
  })
})
