export function restoreGitHubPagesRedirect(baseUrl: string): void {
  const redirect = new URLSearchParams(window.location.search).get('redirect')
  if (!redirect || !redirect.startsWith('/') || redirect.startsWith('//')) {
    return
  }

  const normalizedBase = baseUrl === '/' ? '/' : baseUrl.replace(/\/$/, '')
  const inBase =
    normalizedBase === '/' ||
    redirect === normalizedBase ||
    redirect.startsWith(`${normalizedBase}/`)

  if (!inBase) {
    return
  }

  window.history.replaceState(null, '', redirect)
}
