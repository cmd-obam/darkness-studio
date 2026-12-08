import { describe, expect, it } from 'vitest'
import { routerBasename } from '../utils/routerBasename.ts'

describe('routerBasename', () => {
  it('omits the basename for the local dev server', () => {
    expect(routerBasename('/')).toBeUndefined()
  })

  it('drops the trailing slash used by GitHub Pages', () => {
    expect(routerBasename('/darkness-studio/')).toBe('/darkness-studio')
  })
})
