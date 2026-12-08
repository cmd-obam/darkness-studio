import { afterEach, describe, expect, it } from 'vitest'
import { restoreGitHubPagesRedirect } from '../utils/githubPages.ts'

afterEach(() => {
  window.history.replaceState(null, '', '/')
})

describe('restoreGitHubPagesRedirect', () => {
  it('restores a path inside the project site', () => {
    window.history.replaceState(
      null,
      '',
      '/darkness-studio/?redirect=%2Fdarkness-studio%2Fgallery',
    )

    restoreGitHubPagesRedirect('/darkness-studio/')

    expect(window.location.pathname).toBe('/darkness-studio/gallery')
  })

  it('leaves an external redirect in place', () => {
    window.history.replaceState(
      null,
      '',
      '/?redirect=https%3A%2F%2Fexample.com',
    )

    restoreGitHubPagesRedirect('/')

    expect(window.location.pathname).toBe('/')
    expect(window.location.search).toContain('redirect=')
  })

  it('leaves a path outside the project base in place', () => {
    window.history.replaceState(
      null,
      '',
      '/darkness-studio/?redirect=%2Fgallery',
    )

    restoreGitHubPagesRedirect('/darkness-studio/')

    expect(window.location.pathname).toBe('/darkness-studio/')
  })
})
