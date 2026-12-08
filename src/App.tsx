import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './components/layout/AppLayout.tsx'
import { CreatorPage } from './pages/Creator/CreatorPage.tsx'
import { GalleryPage } from './pages/Gallery/GalleryPage.tsx'
import { routerBasename } from './utils/routerBasename.ts'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/creator" replace />} />
        <Route path="creator" element={<CreatorPage />} />
        <Route path="gallery" element={<GalleryPage />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter basename={routerBasename(import.meta.env.BASE_URL)}>
      <AppRoutes />
    </BrowserRouter>
  )
}
