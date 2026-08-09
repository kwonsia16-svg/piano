# 피아노 악보 관리 (Piano Sheet Manager)

개인용 피아노 악보 관리 웹앱. 악보 이미지는 본인 Google Drive에, 곡/카테고리 메타데이터는 Google Sheets에 저장하고, Vercel에 배포합니다.

전체 아키텍처/단계별 계획은 `imperative-dancing-dijkstra.md` 플랜 문서를 참고하세요.

## 기술 스택

Next.js 16 (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Auth.js v5 (Google OAuth) ·
`googleapis` · Google Sheets(메타데이터) · Google Drive(이미지) · Upstash Redis(refresh token) ·
TanStack Query · Embla Carousel · Recharts

## 최초 설정 (1회, 수동)

### 1. Google Cloud 프로젝트 & OAuth 클라이언트

1. [console.cloud.google.com](https://console.cloud.google.com) → 새 프로젝트 생성
2. **APIs & Services → Library** → `Google Drive API`, `Google Sheets API` 활성화
3. **APIs & Services → OAuth consent screen**
   - User type: **External**
   - Scopes: `.../auth/drive.file`, `.../auth/spreadsheets`, `openid`, `email`, `profile`
   - Test users에 본인 Google 이메일 추가
   - **Publish App** 클릭 (검증 심사 불필요한 범위이므로 바로 전환 가능 — refresh token이 7일 후 만료되지 않도록 하기 위해 필요)
4. **APIs & Services → Credentials → Create Credentials → OAuth Client ID**
   - Application type: Web application
   - Authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google` (로컬 개발)
     - `https://<vercel-도메인>/api/auth/callback/google` (배포 후 추가)
   - 생성된 **Client ID / Client Secret**을 보관

### 2. Google Sheet 만들기

[sheets.google.com](https://sheets.google.com)에서 새 스프레드시트를 만들고, 아래 4개 탭을 만들어 각 헤더 행을 정확히 입력하세요 (순서 중요):

| 탭 이름 | 헤더 행 (A1부터) |
|---|---|
| `Categories` | `id`, `name`, `icon`, `sortOrder`, `createdAt`, `updatedAt` |
| `Songs` | `id`, `title`, `categoryId`, `icon`, `status`, `ratings`, `composer`, `notes`, `sortOrder`, `createdAt`, `updatedAt` |
| `SheetPages` | `id`, `songId`, `pageOrder`, `driveFileId`, `driveViewUrl`, `width`, `height`, `createdAt` |
| `Settings` | `key`, `value` (아래 행에 `statusOptions`/`ratingOptions` 등을 넣어도 되고, 비워두면 앱 기본값 사용) |

브라우저 주소창 URL `https://docs.google.com/spreadsheets/d/<이 부분>/edit`에서 ID를 복사 → `GOOGLE_SHEET_ID`

### 3. Google Drive 루트 폴더 만들기

[drive.google.com](https://drive.google.com)에서 폴더 하나 생성 (예: `Piano Sheets`).
URL `https://drive.google.com/drive/folders/<이 부분>`에서 ID를 복사 → `GOOGLE_DRIVE_ROOT_FOLDER_ID`

### 4. Upstash Redis (refresh token 저장용)

Vercel 대시보드 → Storage → Marketplace → Upstash(Redis) 연동을 추가하면 `KV_REST_API_URL`/`KV_REST_API_TOKEN`이 프로젝트 환경변수에 자동으로 채워집니다. 로컬 개발용으로는 Upstash 콘솔에서 같은 값을 복사해 `.env.local`에 넣으면 됩니다.

### 5. 환경 변수

`.env.local.example`을 복사해 `.env.local`로 저장하고 위에서 얻은 값들을 채우세요:

```bash
cp .env.local.example .env.local
```

`AUTH_SECRET`은 아래 명령으로 생성:

```bash
npx auth secret
```

## 로컬 개발

```bash
npm install
npm run dev
```

http://localhost:3000 접속 → Google 로그인 → `.env.local`의 `ALLOWED_GOOGLE_EMAIL`과 일치하는 계정만 접근 가능합니다.

## Vercel 배포

1. 이 저장소를 GitHub에 push
2. [vercel.com/new](https://vercel.com/new)에서 저장소를 Import
3. 위 환경 변수를 Vercel 프로젝트 Settings → Environment Variables에 동일하게 등록 (Upstash는 Marketplace 연동 시 자동 등록)
4. 배포 후 Google Cloud Console의 OAuth 클라이언트 Authorized redirect URI에 `https://<배포 도메인>/api/auth/callback/google` 추가

## 진행 상태

- [x] Phase 0 — 스캐폴딩
- [x] Phase 1 — 로그인 게이트 + Sheets/Drive 읽기 전용 연동
- [ ] Phase 2 — 카테고리/곡 CRUD
- [ ] Phase 3 — 업로드 파이프라인
- [ ] Phase 4 — 풀스크린 뷰어 (스와이프/페이지모드)
- [ ] Phase 5 — 리스트/아이콘 뷰 모드 + 이모지 피커
- [ ] Phase 6 — 통계 대시보드
- [ ] Phase 7 — 폴리싱
