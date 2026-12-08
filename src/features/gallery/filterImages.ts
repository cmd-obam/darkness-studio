import type {
  GalleryCategoryFilter,
  GalleryImageRecord,
  GallerySort,
} from '../../types/gallery.ts'

export function filterGalleryImages(
  images: GalleryImageRecord[],
  options: {
    category: GalleryCategoryFilter
    query: string
    sort: GallerySort
  },
): GalleryImageRecord[] {
  const query = options.query.trim().toLocaleLowerCase()
  const visible = images.filter((image) => {
    const categoryMatches =
      options.category === 'all' || image.category === options.category
    const nameMatches =
      query.length === 0 || image.name.toLocaleLowerCase().includes(query)
    return categoryMatches && nameMatches
  })

  return visible.sort((left, right) => {
    if (options.sort === 'name') {
      return (
        left.name.localeCompare(right.name, 'ko') ||
        left.id.localeCompare(right.id)
      )
    }

    const byDate = left.createdAt.localeCompare(right.createdAt)
    if (options.sort === 'oldest') {
      return byDate || left.id.localeCompare(right.id)
    }

    return -byDate || right.id.localeCompare(left.id)
  })
}
