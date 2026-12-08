import { useEffect, useState } from 'react'

export function useObjectUrl(blob: Blob | null): string | null {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!blob) return

    const nextUrl = URL.createObjectURL(blob)
    // The browser creates the URL. Publishing it and revoking it in cleanup
    // keeps the preview in sync, including React Strict Mode's remount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(nextUrl)
    return () => {
      URL.revokeObjectURL(nextUrl)
    }
  }, [blob])

  return blob ? url : null
}
