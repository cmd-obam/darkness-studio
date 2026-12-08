import { useEffect } from 'react'
import { PromptCreator } from '../../features/prompt/PromptCreator.tsx'

export function CreatorPage() {
  useEffect(() => {
    document.title = '작성 · Darkness Studio'
  }, [])

  return (
    <section className="page">
      <h1>작성</h1>
      <PromptCreator />
    </section>
  )
}
