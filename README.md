# Darkness Studio

중세 다크 판타지 2D 카드 RPG **Darkness**의 이미지 제작과 에셋 관리를 돕는 독립 웹 작업실입니다.

이 저장소는 Godot 게임 프로젝트(`C:\Darkness`)와 하늘사랑교회 사이트(`C:\skylove`)와 분리되어 있습니다. 게임 프로젝트의 파일과 데이터는 수정하지 않습니다.

이번 구성은 개발 환경과 기본 화면만 포함합니다.

- **작성**: 이미지 제작용 프롬프트 생성과 복사. 프롬프트 원문은 `src/templates`에서 카테고리별로 관리합니다.
- **도감**: 제작된 이미지 등록, 분류, 검색.

프롬프트 본문과 도감 기능은 아직 없습니다. 템플릿 목록은 비어 있으며, 이후 제공되는 Darkness 제작 프롬프트를 넣습니다.

## 개발 환경

이 PC에서 확인한 도구입니다. 이미 설치되어 있어 다시 설치하지 않았습니다.

| 도구    | 버전             |
| ------- | ---------------- |
| Node.js | 24.14.0          |
| npm     | 11.9.0           |
| Git     | 2.53.0.windows.2 |
| Cursor  | 설치됨           |
| VS Code | 설치됨           |

Vite 8은 Node.js `^20.19.0 || >=22.12.0`을 요구합니다. Vitest 5는 그보다 좁아서 `^22.12.0 || ^24.0.0 || >=26.0.0`입니다. 현재 Node.js 24.14.0은 둘 다 만족합니다.

## 기술 스택

Vite 공식 React + TypeScript 템플릿이 고른 버전을 기준으로, 서로 호환되는 안정 버전을 설치했습니다.

- React 19, TypeScript 6, Vite 8
- React Router 8, Lucide React, Supabase JS
- ESLint, Prettier, Vitest, React Testing Library
- GitHub Actions에서 검사 후 GitHub Pages로 배포

정확한 버전은 `package-lock.json`에 고정되어 있습니다.

## 시작

```bash
npm install
npm run dev
```

개발 서버 주소는 `http://127.0.0.1:5173/` 입니다. 처음 열면 작성 탭으로 이동합니다.

```bash
npm run lint
npm run format:check
npm test
npm run build
npm run preview
```

프로덕션 빌드의 base 경로는 `/darkness-studio/` 입니다. 미리보기는 `http://127.0.0.1:4173/darkness-studio/` 에서 확인합니다.

## 환경 변수

`.env.example`을 `.env`로 복사한 뒤 Supabase URL과 anon public key를 넣습니다. 서비스 롤 키는 사용하지 않습니다. `.env`는 Git에 포함되지 않습니다.

도감 저장 기능은 아직 연결되어 있지 않습니다. 클라이언트 생성만 `src/lib/supabase.ts`에 준비되어 있습니다.

## 폴더

| 경로                            | 역할                      |
| ------------------------------- | ------------------------- |
| `src/pages`                     | 작성, 도감 화면           |
| `src/components/layout`         | 공통 헤더와 화면 틀       |
| `src/components/common`         | 여러 화면에서 쓰는 조각   |
| `src/features/prompt`           | 프롬프트 생성 기능        |
| `src/features/gallery`          | 도감 기능                 |
| `src/templates`                 | 카테고리별 프롬프트 원문  |
| `src/hooks`                     | 공통 훅                   |
| `src/lib`                       | Supabase 클라이언트       |
| `src/services`                  | 외부 저장소 호출          |
| `src/types`                     | 공유 타입                 |
| `src/utils`                     | 라우터, GitHub Pages 보조 |
| `src/styles`                    | 전역 스타일               |
| `src/tests`                     | Vitest 테스트             |
| `public/icons`, `public/images` | 정적 아이콘과 이미지      |

프롬프트 카테고리는 캐릭터, 몬스터, 장비, 마을, 필드, 던전, 기타입니다.

## GitHub Pages

저장소 이름이 `darkness-studio`일 때 프로젝트 사이트 주소는 `https://<사용자>.github.io/darkness-studio/` 입니다. 저장소 이름이 달라지면 `vite.config.ts`의 `githubPagesBase`와 `public/404.html`의 경로를 함께 바꿉니다.

`.github/workflows/ci.yml`은 push와 pull request에서 lint, 포맷, 테스트, 빌드를 실행합니다. `main`에 push되면 GitHub Pages로 배포합니다. 이 저장소는 아직 GitHub remote에 연결되어 있지 않습니다.
