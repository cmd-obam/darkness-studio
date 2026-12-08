import { Outlet } from 'react-router'
import { Header } from './Header.tsx'

export function AppLayout() {
  return (
    <div className="app-shell">
      <Header />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
