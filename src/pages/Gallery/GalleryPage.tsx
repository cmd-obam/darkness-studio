import { useEffect } from 'react'

export function GalleryPage() {
  useEffect(() => {
    document.title = '도감 · Darkness Studio'
  }, [])

  return (
    <section className="page">
      <h1>도감</h1>
      <p>
        제작된 이미지를 등록하고 분류해서 찾는 화면입니다. 등록과 검색은 다음
        단계에서 이 탭에 붙습니다.
      </p>
    </section>
  )
}
