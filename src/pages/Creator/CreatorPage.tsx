import { useEffect } from 'react'

export function CreatorPage() {
  useEffect(() => {
    document.title = '작성 · Darkness Studio'
  }, [])

  return (
    <section className="page">
      <h1>작성</h1>
      <p>
        이미지 제작용 프롬프트를 고르고 복사하는 화면입니다. 생성과 복사는 다음
        단계에서 이 탭에 붙습니다.
      </p>
    </section>
  )
}
