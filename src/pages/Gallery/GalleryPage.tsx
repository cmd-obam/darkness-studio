import { useEffect, useMemo } from 'react'
import { GalleryBrowser } from '../../features/gallery/GalleryBrowser.tsx'
import { createIndexedDbGalleryRepository } from '../../services/indexedDbGalleryRepository.ts'

export function GalleryPage() {
  const repository = useMemo(() => createIndexedDbGalleryRepository(), [])

  useEffect(() => {
    document.title = '도감 · Darkness Studio'
  }, [])

  return (
    <section className="page">
      <h1>도감</h1>
      <GalleryBrowser repository={repository} />
    </section>
  )
}
