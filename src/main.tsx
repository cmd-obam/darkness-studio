import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './styles/global.css'
import { restoreGitHubPagesRedirect } from './utils/githubPages.ts'

restoreGitHubPagesRedirect(import.meta.env.BASE_URL)

const root = document.getElementById('root')
if (!root) {
  throw new Error('Root element #root was not found.')
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
